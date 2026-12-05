-- =============================================================================
-- NexLab — Migration 0031: preferência de ocultar valores financeiros por usuário
--
-- Aplicada no projeto em produção em 2026-12-05 via MCP (apply_migration).
-- O conteúdo é idempotente (if not exists / create or replace), então rodar
-- de novo pelo `supabase db push` não duplica nada.
-- =============================================================================

-- Valores financeiros (totais faturados e contagens dos KPIs) passam a vir
-- escondidos por padrão. Cada usuário escolhe o próprio padrão em Meu Perfil.
alter table public.profiles
  add column if not exists mostrar_valores boolean not null default false;

comment on column public.profiles.mostrar_valores is
  'Mostra valores financeiros por padrão. Falso esconde os valores ao abrir o aplicativo; o usuário pode revelar temporariamente com o botão de olho.';

-- Permite editar somente a própria preferência, sem reabrir a possibilidade
-- de alterar role, ativo ou empresa_id, seguindo o padrão de
-- update_my_profile_name (migration 0016).
create or replace function public.update_my_mostrar_valores(p_mostrar boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
     set mostrar_valores = p_mostrar
   where id = (select auth.uid())
     and ativo = true;

  if not found then
    raise exception 'Perfil ativo não encontrado.';
  end if;
end;
$$;

revoke all on function public.update_my_mostrar_valores(boolean) from public, anon;
grant execute on function public.update_my_mostrar_valores(boolean) to authenticated;
