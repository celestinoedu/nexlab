-- Credenciais próprias do conector. O cliente MCP nunca recebe uma chave Supabase.
create schema nexlab_mcp_private;
revoke all on schema nexlab_mcp_private from public, anon, authenticated;
grant usage on schema nexlab_mcp_private to service_role;

create table nexlab_mcp_private.conexoes (
  id uuid primary key default gen_random_uuid(),
  chave_hash bytea unique not null,
  usuario_id uuid not null references public.profiles(id) on delete cascade,
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  nome text not null,
  permite_escrita boolean not null default false,
  permite_identificacao boolean not null default false,
  expira_em timestamptz not null,
  revogada_em timestamptz
);

create table nexlab_mcp_private.operacoes (
  conexao_id uuid not null references nexlab_mcp_private.conexoes(id) on delete cascade,
  pedido_id uuid not null,
  conteudo_hash bytea not null,
  resultado jsonb not null,
  primary key (conexao_id, pedido_id)
);

alter table nexlab_mcp_private.conexoes enable row level security;
alter table nexlab_mcp_private.operacoes enable row level security;
grant select, insert, update on nexlab_mcp_private.conexoes to service_role;
grant select, insert on nexlab_mcp_private.operacoes to service_role;

create function public.nexlab_mcp_emitir(
  p_usuario uuid, p_nome text, p_escrita boolean default false,
  p_identificacao boolean default false, p_validade_dias int default 7
) returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_empresa uuid;
  v_id uuid;
  v_chave text := 'nxl_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_expira timestamptz := now() + make_interval(days => p_validade_dias);
begin
  if nullif(btrim(p_nome), '') is null or length(p_nome) > 100
     or p_validade_dias is null or p_validade_dias not between 1 and 30 then
    raise exception 'Informe nome e validade de 1 a 30 dias para a conexão.';
  end if;
  select p.empresa_id into v_empresa
    from public.profiles p join public.empresas e on e.id = p.empresa_id
   where p.id = p_usuario and p.ativo and not e.is_demo;
  if not found or public.empresa_bloqueada(v_empresa) then
    raise exception 'Perfil indisponível para integração.';
  end if;
  insert into nexlab_mcp_private.conexoes (chave_hash, usuario_id, empresa_id, nome, permite_escrita, permite_identificacao, expira_em)
  values (sha256(convert_to(v_chave, 'UTF8')), p_usuario, v_empresa, btrim(p_nome), p_escrita, p_identificacao, v_expira)
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'chave', v_chave, 'expira_em', v_expira);
end;
$$;

create function public.nexlab_mcp_revogar(p_conexao uuid) returns boolean
language sql set search_path = '' as $$
  with revogada as (
    update nexlab_mcp_private.conexoes set revogada_em = now()
    where id = p_conexao and revogada_em is null returning id
  )
  select exists (select 1 from revogada);
$$;

create function public.nexlab_mcp_executar(p_chave text, p_acao text, p_dados jsonb default '{}')
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_conexao nexlab_mcp_private.conexoes;
  v_entidade public.entidades;
  v_servico public.servicos;
  v_preco public.tabela_precos;
  v_ordem public.ordens_servico;
  v_anterior nexlab_mcp_private.operacoes;
  v_limite int;
  v_offset int;
  v_item jsonb;
  v_pedido uuid;
  v_hash bytea;
  v_resultado jsonb;
begin
  if p_chave is null or p_chave !~ '^nxl_[0-9a-f]{64}$' then
    return null;
  end if;
  select c.* into v_conexao
    from nexlab_mcp_private.conexoes c
    join public.profiles p on (p.id, p.empresa_id) = (c.usuario_id, c.empresa_id)
    join public.empresas e on e.id = c.empresa_id
   where c.chave_hash = sha256(convert_to(p_chave, 'UTF8'))
     and c.revogada_em is null and c.expira_em > now() and p.ativo and not e.is_demo;
  if not found or public.empresa_bloqueada(v_conexao.empresa_id) then
    return null;
  end if;

  if p_acao = 'autorizar' then
    return jsonb_build_object('escrita', v_conexao.permite_escrita, 'identificacao', v_conexao.permite_identificacao);
  end if;

  if p_acao in ('visualizar_os', 'visualizar_servicos') then
    v_limite := greatest(1, least(50, coalesce((p_dados->>'limite')::int, 20)));
    v_offset := greatest(0, least(10000, coalesce((p_dados->>'offset')::int, 0)));
    if p_acao = 'visualizar_servicos' then
      select coalesce(jsonb_agg(to_jsonb(s) order by s.nome, s.id), '[]') into v_resultado from (
        select s.id, s.nome, s.categoria, s.preco_padrao, s.tempo_medio_dias, s.ativo
        from public.servicos s
        where s.empresa_id = v_conexao.empresa_id
          and (not (p_dados ? 'id') or s.id = (p_dados->>'id')::uuid)
          and (coalesce((p_dados->>'incluir_inativos')::boolean, false) or s.ativo or p_dados ? 'id')
          and strpos(lower(s.nome), lower(coalesce(p_dados->>'busca', ''))) > 0
        order by s.nome, s.id limit v_limite + 1 offset v_offset
      ) s;
    else
      select coalesce(jsonb_agg(to_jsonb(o) order by o.numero_os desc), '[]') into v_resultado from (
        select o.id, o.numero_os, o.numero_os_cliente, o.entidade_id, e.nome as entidade, e.tipo as tipo_entidade,
               case when v_conexao.permite_identificacao then o.cliente_final end as cliente_final,
               case when v_conexao.permite_identificacao then o.nome_paciente end as nome_paciente,
               case when v_conexao.permite_identificacao then o.observacoes end as observacoes,
               o.status, o.data_recebimento, o.data_prevista, o.data_entrega, o.desconto,
               o.status_pagamento, o.forma_pagamento, o.data_pagamento,
               (select coalesce(jsonb_agg(jsonb_build_object(
                 'servico_id', i.servico_id, 'servico', s.nome, 'cor', i.cor, 'arco', i.arco,
                 'quantidade', i.quantidade, 'valor_unitario', i.valor_unitario, 'valor_comissao', i.valor_comissao
               ) order by i.created_at, i.id), '[]')
                from public.ordem_servico_itens i
                join public.servicos s on (s.id, s.empresa_id) = (i.servico_id, i.empresa_id)
                where i.ordem_id = o.id and i.empresa_id = o.empresa_id) as itens
        from public.ordens_servico o
        join public.entidades e on (e.id, e.empresa_id) = (o.entidade_id, o.empresa_id)
        where o.empresa_id = v_conexao.empresa_id
          and (not (p_dados ? 'id') or o.id = (p_dados->>'id')::uuid)
          and (not (p_dados ? 'numero_os') or o.numero_os = (p_dados->>'numero_os')::bigint)
          and (not (p_dados ? 'numero_os_cliente') or o.numero_os_cliente = p_dados->>'numero_os_cliente')
          and (not (p_dados ? 'status') or o.status = (p_dados->>'status')::public.status_os)
          and (not (p_dados ? 'recebida_de') or o.data_recebimento >= (p_dados->>'recebida_de')::date)
          and (not (p_dados ? 'recebida_ate') or o.data_recebimento <= (p_dados->>'recebida_ate')::date)
          and (strpos(lower(e.nome), lower(coalesce(p_dados->>'busca', ''))) > 0
               or (v_conexao.permite_identificacao and strpos(lower(o.nome_paciente), lower(p_dados->>'busca')) > 0))
        order by o.numero_os desc limit v_limite + 1 offset v_offset
      ) o;
    end if;
    return jsonb_build_object(
      'registros', case when jsonb_array_length(v_resultado) > v_limite then v_resultado - v_limite else v_resultado end,
      'proximo_offset', case when jsonb_array_length(v_resultado) > v_limite and v_offset + v_limite <= 10000
                        then v_offset + v_limite end
    );
  end if;

  if p_acao is null or p_acao not in ('cadastrar_os', 'cadastrar_servico') or not v_conexao.permite_escrita then
    raise exception 'A conexão não permite gravar esta operação.';
  end if;
  if (p_dados->>'confirmar')::boolean is distinct from true then
    raise exception 'Confira os dados com o usuário antes de gravar.';
  end if;

  v_pedido := (p_dados->>'pedido_id')::uuid;
  if v_pedido is null then raise exception 'Informe o identificador único do pedido.'; end if;
  v_hash := sha256(convert_to(p_acao || (p_dados - 'pedido_id' - 'confirmar')::text, 'UTF8'));
  perform pg_advisory_xact_lock(hashtextextended(v_conexao.id::text || v_pedido::text, 0));
  select * into v_anterior from nexlab_mcp_private.operacoes
   where conexao_id = v_conexao.id and pedido_id = v_pedido;
  if found then
    if v_anterior.conteudo_hash <> v_hash then
      raise exception 'Este pedido já foi usado com outros dados.';
    end if;
    return v_anterior.resultado;
  end if;

  if p_acao = 'cadastrar_servico' then
    insert into public.servicos (empresa_id, nome, categoria, preco_padrao, tempo_medio_dias, ativo)
    values (v_conexao.empresa_id, btrim(p_dados->>'nome'), nullif(btrim(p_dados->>'categoria'), ''),
            (p_dados->>'preco_padrao')::numeric, (p_dados->>'tempo_medio_dias')::int, coalesce((p_dados->>'ativo')::boolean, true))
    returning * into v_servico;
    v_resultado := jsonb_build_object('id', v_servico.id, 'nome', v_servico.nome);
  else
    if not v_conexao.permite_identificacao and (
      p_dados->>'nome_paciente' is not null or p_dados->>'cliente_final' is not null or p_dados->>'observacoes' is not null
    ) then
      raise exception 'Esta conexão não permite identificação do paciente, cliente final ou observações.';
    end if;
    if jsonb_typeof(p_dados->'itens') is distinct from 'array'
       or jsonb_array_length(p_dados->'itens') not between 1 and 50 then
      raise exception 'Informe de 1 a 50 serviços.';
    end if;
    if p_dados->>'status' = 'entregue' and p_dados->>'data_entrega' is null then
      raise exception 'Informe a data da entrega.';
    end if;
    begin
      select e.* into strict v_entidade from public.entidades e
       where e.empresa_id = v_conexao.empresa_id and e.ativo
         and case when p_dados ? 'entidade_id' then e.id = (p_dados->>'entidade_id')::uuid
                  else lower(btrim(e.nome)) = lower(btrim(p_dados->>'entidade_nome')) end
         and (not (p_dados ? 'tipo_entidade') or e.tipo = (p_dados->>'tipo_entidade')::public.tipo_entidade);
    exception when no_data_found then
      raise exception 'Cliente ou parceiro ativo não encontrado. Confira o nome.';
    when too_many_rows then
      raise exception 'Há mais de um cliente ou parceiro com esse nome. Informe o tipo ou o identificador.';
    end;
    insert into public.ordens_servico (
      empresa_id, created_by, entidade_id, numero_os_cliente, cliente_final, nome_paciente, status,
      data_recebimento, data_prevista, data_entrega, desconto, observacoes, status_pagamento, forma_pagamento, data_pagamento
    )
    values (
      v_conexao.empresa_id, v_conexao.usuario_id, v_entidade.id, nullif(btrim(p_dados->>'numero_os_cliente'), ''),
      nullif(btrim(p_dados->>'cliente_final'), ''), nullif(btrim(p_dados->>'nome_paciente'), ''),
      case when p_dados->>'status' = 'entregue' then 'recebido'::public.status_os
           else coalesce((p_dados->>'status')::public.status_os, 'recebido') end,
      (p_dados->>'data_recebimento')::date, (p_dados->>'data_prevista')::date, null,
      coalesce((p_dados->>'desconto')::numeric, 0), nullif(btrim(p_dados->>'observacoes'), ''),
      case when p_dados->>'status' = 'entregue' then 'pendente'::public.status_pagamento_os
           else coalesce((p_dados->>'status_pagamento')::public.status_pagamento_os, 'pendente') end,
      nullif(btrim(p_dados->>'forma_pagamento'), ''),
      case when p_dados->>'status' is distinct from 'entregue' and p_dados->>'status_pagamento' = 'pago'
           then (p_dados->>'data_pagamento')::date end
    ) returning * into v_ordem;

    for v_item in select value from jsonb_array_elements(p_dados->'itens') loop
      begin
        select s.* into strict v_servico from public.servicos s
         where s.empresa_id = v_conexao.empresa_id and s.ativo
           and case when v_item ? 'servico_id' then s.id = (v_item->>'servico_id')::uuid
                    else lower(btrim(s.nome)) = lower(btrim(v_item->>'servico_nome')) end;
      exception when no_data_found then
        raise exception 'Um dos serviços ativos não foi encontrado. Confira o catálogo.';
      when too_many_rows then
        raise exception 'Há serviços com o mesmo nome. Informe o identificador do serviço.';
      end;
      select t.* into v_preco from public.tabela_precos t
       where t.empresa_id = v_conexao.empresa_id and t.entidade_id = v_entidade.id and t.servico_id = v_servico.id;
      insert into public.ordem_servico_itens (empresa_id, ordem_id, servico_id, cor, arco, quantidade, valor_unitario, valor_comissao)
      values (
        v_conexao.empresa_id, v_ordem.id, v_servico.id, nullif(btrim(v_item->>'cor'), ''),
        (v_item->>'arco')::public.arco_dentario, (v_item->>'quantidade')::int,
        coalesce((v_item->>'valor_unitario')::numeric,
                 case when v_entidade.tipo = 'parceiro' then v_preco.preco_parceiro else v_preco.preco end,
                 v_servico.preco_padrao),
        case when v_entidade.tipo = 'parceiro' then
          case when v_item ? 'valor_comissao' then (v_item->>'valor_comissao')::numeric
               else coalesce(v_preco.preco, v_servico.preco_padrao) end
        end
      );
    end loop;
    -- O financeiro sincroniza a entrega quando todos os itens já existem.
    if p_dados->>'status' = 'entregue' then
      update public.ordens_servico
      set status = 'entregue', data_entrega = (p_dados->>'data_entrega')::date,
          status_pagamento = coalesce((p_dados->>'status_pagamento')::public.status_pagamento_os, 'pendente'),
          data_pagamento = case when p_dados->>'status_pagamento' = 'pago' then (p_dados->>'data_pagamento')::date end
      where id = v_ordem.id and empresa_id = v_conexao.empresa_id
      returning * into v_ordem;
    end if;
    v_resultado := jsonb_build_object('id', v_ordem.id, 'numero_os', v_ordem.numero_os, 'status', v_ordem.status);
  end if;

  insert into nexlab_mcp_private.operacoes (conexao_id, pedido_id, conteudo_hash, resultado)
  values (v_conexao.id, v_pedido, v_hash, v_resultado);
  return v_resultado;
end;
$$;

revoke all on function public.nexlab_mcp_emitir(uuid, text, boolean, boolean, int),
  public.nexlab_mcp_revogar(uuid), public.nexlab_mcp_executar(text, text, jsonb)
from public, anon, authenticated;
grant execute on function public.nexlab_mcp_emitir(uuid, text, boolean, boolean, int),
  public.nexlab_mcp_revogar(uuid), public.nexlab_mcp_executar(text, text, jsonb)
to service_role;
