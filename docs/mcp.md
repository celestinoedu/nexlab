# MCP do NexLab

O piloto roda em uma Edge Function do Supabase. O endereço usa a mesma infraestrutura do NexLab e atende clientes MCP com Streamable HTTP e cabeçalho `Authorization: Bearer` configurável. O cliente recebe uma credencial própria do conector. A credencial administrativa do Supabase fica no servidor.

A Meta documenta conectores personalizados no Muse. O suporte direto a um endereço MCP, a esse tipo de autenticação e ao uso dentro do WhatsApp depende de teste no produto. As quatro ferramentas podem ser testadas com um cliente MCP compatível antes da ativação no Muse. [Conectores no Muse](https://www.meta.com/en-gb/help/superintelligence/1687253048996149/)

| Ferramenta | O que faz |
|---|---|
| `nexlab_cadastrar_os` | Cliente ou parceiro por nome exato ou ID, número externo, cliente final, paciente, situação, datas, desconto, observações, pagamento e itens. Cada item aceita serviço, cor, arco, quantidade, preço e comissão. O NexLab calcula a numeração e aplica a tabela negociada quando os valores são omitidos. |
| `nexlab_visualizar_os` | Busca por identificador, número, referência do cliente, situação, clínica, cliente, parceiro ou intervalo de recebimento. Retorna detalhes, itens e pagamento. O nome do paciente fica pesquisável apenas na conexão com essa permissão. |
| `nexlab_cadastrar_servico` | Nome, categoria, preço padrão, prazo médio e indicação de ativo. |
| `nexlab_visualizar_servicos` | Consulta por nome ou identificador, com preço, prazo e opção de ver serviços inativos. |

### Gravação e permissões

- O assistente deve mostrar a operação e aguardar a confirmação do usuário antes de enviar `confirmar: true`. Esse campo registra a confirmação informada pelo cliente MCP. Ele depende da interface do assistente para apresentar o resumo à pessoa.
- Envie um UUID por pedido e reutilize o mesmo UUID e os mesmos dados ao repetir uma tentativa. O NexLab devolve o registro já criado e rejeita o mesmo identificador com conteúdo diferente.
- Cada credencial tem prazo, pertence a um perfil ativo de um laboratório e pode ser revogada imediatamente. Uma conexão somente leitura tem acesso às duas consultas.
- O nome do paciente, o cliente final e as observações dependem da permissão de identificação na credencial. No piloto, use registros fictícios e mantenha essa permissão desativada. Autorize o uso de dados reais somente após avaliar o tratamento desses dados no assistente escolhido. [Glossário da ANPD](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/glossario-anpd)

### Teste local

```powershell
npm.cmd run test:db
npx.cmd --yes deno test --node-modules-dir=none --no-lock --allow-net=127.0.0.1 tests/mcp/handler_test.ts
```

O teste de transporte inicia um servidor local e usa o SDK oficial de cliente MCP. As migrations e as operações de banco usam o Postgres local descartável descrito no SETUP.

### Ativação do piloto

Em um ambiente de teste com dados fictícios, aplique a migration `20261215002938_nexlab_mcp.sql`. A publicação usa a validação de credencial própria do NexLab.

```sh
supabase functions deploy nexlab-mcp --no-verify-jwt
supabase secrets set NEXLAB_MCP_ENABLED=true
```

Em uma sessão administrativa do banco, use a função abaixo com o ID do perfil de teste. O resultado inclui a chave, mostrada uma vez. Guarde-a no cofre ou no campo de credenciais do cliente e retenha o ID da conexão para eventual revogação.

```sql
select public.nexlab_mcp_emitir(
  '<uuid-do-perfil-de-teste>', 'Assistente do laboratório', true, false, 7
);

select public.nexlab_mcp_revogar('<uuid-da-conexao>');
```

Informe a URL `https://<projeto>.supabase.co/functions/v1/nexlab-mcp` e configure o campo seguro do cliente para enviar a credencial no cabeçalho `Authorization` como Bearer. Clientes que exigem login via OAuth precisam de uma etapa de integração própria. Se um cliente enviar um cabeçalho `Origin`, habilite somente o endereço desse cliente na variável `NEXLAB_MCP_ORIGINS`.
