# NexLab — Roadmap

Atualizar este arquivo ao final de cada sessão de trabalho relevante, marcando o que foi concluído.

**Integração com assistentes:** piloto MCP preparado para cadastrar e consultar OS e serviços. O próximo passo é validar a conexão com o Muse em ambiente de teste. [Operação do MCP](mcp.md)

**Atualização 2026-12-08 — menu administrativo no celular:** corrigida a sobreposição do Dashboard sobre o menu da conta. O painel confirma a permissão ao abrir e distingue falha de conexão de acesso restrito.

**Atualização 2026-12-05 — valores financeiros escondidos por padrão:** ao abrir o aplicativo, os valores começam escondidos (••••) nas Ordens de Serviço e no Dashboard. Cada usuário escolhe o padrão em Meu Perfil ("Mostrar valores financeiros por padrão"), salvo no banco (`profiles.mostrar_valores`, migration `0031`, RPC `update_my_mostrar_valores`). O botão de olho continua revelando temporariamente nas duas telas, e as duas usam o mesmo controle.

**Atualização 2026-10-01 — busca de serviços na Nova OS:** o seletor passou a buscar trechos do nome, sem exigir acentos. A correspondência aproximada mostrava serviços sem relação com o termo digitado, como ao buscar "Monta".

**Atualização 2026-09-30 — impressão de canhotos:** removido o corte fixo das observações em 55 caracteres; o PDF passa a exibir o texto completo no espaço disponível do canhoto.

**Atualização 2026-09-17 — relatório por Cliente/Parceiro e mobile:** o relatório por período ou por OS selecionadas passa a aceitar entidades cadastradas tanto como Cliente quanto como Parceiro, preservando o cálculo de valor cheio/comissão de cada tipo. A lista de OS também recebeu larguras mínimas maiores para impedir sobreposição de status, datas e valores durante a rolagem horizontal no celular.

**Atualização 2026-09-02 — primeiro acesso por convite:** corrigido o conflito entre o fragmento de autenticação do Supabase e o `HashRouter`; links válidos abrem a criação de senha e links expirados exibem orientação, sem tela branca.

**Atualização 2026-09-01 — auditoria do saldo a receber:** corrigida a ordem de gravação que criava contas zeradas ou com valores antigos; migration `0017` reconcilia o histórico e sincroniza valor, entidade e mês de OS entregues. Lista de OS, Dashboard e Contas a Receber agora usam o mesmo saldo de contas abertas.

**Atualização 2026-09-15 — relatório de parceiros:** o hub de Relatórios ganhou emissão por parceiro e por período (personalizado de até 30 dias, mensal, semestral ou anual) ou por múltiplas Ordens de Serviço selecionadas. O extrato de um parceiro também oferece acesso direto ao relatório por OS; a seleção mostra os serviços feitos em cada ordem e permite buscar por número, cliente, paciente ou serviço. O PDF inclui todos os itens das OS marcadas. O pop-up ocupa quase toda a área útil no computador e foi otimizado para celular.

**Atualização 2026-09-24 — transparência e UX de Nova OS (v0.24.0):** adicionadas explicações aos indicadores monetários, distinguindo total operacional e contas em aberto. Modal de OS ampliado com ações fixas e conteúdo rolável; listas pesquisáveis compensam o zoom global e respeitam o espaço da tela. O preço sugerido de cada serviço prioriza a tabela do Cliente/Parceiro e usa o preço padrão do catálogo quando não existe valor específico, mesmo se a entidade for selecionada depois do serviço.

## Fase 1 — Fundação ✅ concluída em 2026-08-09 (v0.1.0)

- [x] Scaffold Vite + React + TypeScript, Tailwind v4, estrutura de pastas por feature.
- [x] Identidade visual definida (`docs/design-system.md`) e aplicada via tokens (`src/index.css`).
- [x] Componentes base de UI (Button, Input, Label, Card, Badge, Avatar, DropdownMenu, Logo).
- [x] Schema completo do banco (`supabase/migrations/0001_init.sql`) + seed do catálogo de serviços real (`supabase/seed.sql`).
- [x] Autenticação: login (e-mail + senha), "esqueci minha senha", sessão persistente, `ProtectedRoute`.
- [x] Layout base (Sidebar desktop + navegação mobile simplificada, Topbar com menu do usuário).
- [x] Dashboard inicial (placeholder de indicadores).
- [x] Documentação completa (`CLAUDE.md`, `docs/architecture.md`, `docs/database-schema.md`, `docs/business-rules.md`, `docs/ux-flows.md`, `docs/design-system.md`).
- [x] CI/CD: `.github/workflows/deploy.yml` (build + deploy automático no GitHub Pages a cada push em `main`).
- [x] `SETUP.md` com o passo a passo manual (criar projeto Supabase, rodar migration, configurar secrets do GitHub, habilitar Pages).

**Atualização**: projeto Supabase criado, migration `0001_init.sql` e `seed.sql` rodados com sucesso em 2026-08-09. Ainda falta confirmar se os secrets do GitHub e o GitHub Pages foram habilitados (`SETUP.md` § 5-6) — necessário para o deploy automático funcionar de ponta a ponta.

## Fase 2 — Módulo Demandas completo ✅ concluída em 2026-08-09 (v0.4.0)

- [x] CRUD de demandas (`DemandaFormDialog` único para criar/editar, ver `docs/ux-flows.md`).
- [x] Visão Kanban com drag-and-drop (`@dnd-kit`), atualização otimista de status.
- [x] Visão Lista com busca e filtros (status, mês).
- [x] Alertas visuais de prazo (badge verde/amarelo/vermelho) no card do Kanban.
- [x] Confirmação rápida de entrega (`EntregaConfirmDialog`) ao mover para "Entregue".
- [x] Demandas virou a tela inicial do sistema (`/`), substituindo o Dashboard placeholder.
- [x] Dados de exemplo inseridos no banco (6 entidades, preços/comissões, 19 demandas) para testar o módulo ponta a ponta.
- [ ] Atalho "gerar Nota de Serviço" ao confirmar entrega — adiado para a Fase 4 (PDF ainda não existe).

## Fase 2.1 — Ordens de Serviço multi-item + correções ✅ concluída em 2026-08-09 (v0.5.0)

Correções pedidas após o primeiro teste do módulo (era "Demandas"):

- [x] **Renomeado "Demanda" → "Ordem de Serviço (OS)"** em todo o sistema (código, telas, banco, docs).
- [x] **Uma OS pode ter vários serviços** (`ordem_servico_itens`), cada um com Cor e Arco (Superior/Inferior) próprios — catálogo continua só com o "serviço pai".
- [x] Catálogo de serviços ganhou `tempo_medio_dias`, usado para sugerir a data de entrega prevista.
- [x] Campo **Número da OS** visível e editável na criação (sugestão automática, mas pode ser sobrescrito).
- [x] Campos **Data de Recebimento** e **Data de entrega (prevista)** expostos no formulário.
- [x] **Lista voltou a ser a visão padrão** (Kanban continua disponível pelo toggle).
- [x] **Download do PDF da OS** (sempre baixa arquivo, nunca só abre pra visualizar) — disponível quando o status é Entregue, no Kanban e na Lista.
- [x] Catálogo de serviços trocado pela **tabela de preços real da GRS Lab** (fornecida pelo cliente), com prazo padrão de 7 dias úteis.
- [x] Ajustes de responsividade mobile no formulário (grids e itens empilham em telas pequenas).
- [x] Nova migration `0002_ordens_servico.sql` (substitui `demandas` por `ordens_servico` + `ordem_servico_itens`).

## Fase 3 — Clientes/Parceiros + Catálogo + Tabela de Preços ✅ concluída em 2026-08-10 (v0.6.0)

- [x] Cadastro de Clientes e Parceiros (`EntidadesPage`): lista com busca, filtro por tipo e opção "mostrar inativos"; formulário único de criar/editar (`EntidadeFormDialog`).
- [x] CRUD do Catálogo de Serviços (`ServicosPage`): lista com busca e filtro por categoria; formulário único de criar/editar (`ServicoFormDialog`), incluindo preço padrão e tempo médio.
- [x] Tela de Tabela de Preços por entidade (`TabelaPrecosDialog`), acessada a partir da lista de Clientes/Parceiros: um campo por serviço (preço para Cliente, comissão para Parceiro), em branco = usa o preço padrão do catálogo. Escrita restrita a `admin` (`useProfile`), operador só visualiza.
- [x] "Exclusão" implementada como desativação (`ativo = false`) — preserva o histórico de OS já vinculado, consistente com o filtro que os comboboxes de OS já aplicavam.

## Fase 4 — Gestão financeira ✅ concluída em 2026-08-10 (v0.7.0)

Pedido do usuário após testar o módulo de Clientes/Parceiros: gestão mínima mas real das finanças do laboratório, além do que estava previsto originalmente para a Fase 4.

- [x] **Contas a Receber real por OS** (`contas_receber`, migration `0003`): toda OS que vira "Entregue" gera automaticamente uma linha a receber (trigger `security definer`). Tela `ContasReceberPage` com marcar como pago/pendente e "excluir" (soft-delete com justificativa obrigatória, só `admin`, linha some da visão padrão a menos que filtrada).
- [x] **Status financeiro na OS**: campos de Status (editável no formulário, não só no Kanban), Status financeiro (Pendente/Pago) e Forma de pagamento.
- [x] **Extrato de OS por Cliente/Parceiro** (`EntidadeExtratoPage`, `/clientes-parceiros/:id`): resumo por período + **Relatório de Fechamento em PDF** (sempre download) para enviar ao próprio Cliente/Parceiro. Clicar numa linha de Clientes e Parceiros agora abre esse extrato; "Editar cadastro" virou um botão à parte.
- [x] **Despesas** (`despesas`, `DespesasPage`, `/despesas`): cadastro simples (categoria, descrição, valor, data, observações), novo item de Sidebar.
- [x] **Fechamento Financeiro** (`fechamentos_financeiros`, `FechamentoFinanceiroPage`, `/fechamento`): resultado do laboratório por mês (recebido − despesas), ação "Fechar o mês" (só admin), novo item de Sidebar.
- [ ] Geração de PDF da Nota de Serviço (cupom, numeração automática) — adiado, fora do pedido desta rodada.
- [ ] Dashboard com indicadores reais (substituir placeholders da Fase 1) — adiado.
- [ ] Tela própria para `fechamentos` (fechamento por entidade, existente desde a v0.1.0) — segue sem UI, não foi pedida nesta rodada.

## Fase 4.1 — Relatórios: impressão de canhotos ✅ concluída em 2026-08-13 (v0.10.0)

- [x] **Impressão de canhotos de OS** (`RelatoriosPage` vira hub de ferramentas em `/relatorios`; a impressão em si mora em `CanhotosPage`, `/relatorios/canhotos`): lista de OS com busca/filtro por status/mês, seleção por checkbox e campo de **vias por OS**; botão "Imprimir canhotos" gera um único PDF com um canhoto por via numa grade fixa 2×2 (4 canhotos) por página A4 com borda tracejada de recorte — grade sempre fixa com largura, altura e overflow travados, nunca expande quando há poucas OS nem corta uma OS entre colunas/linhas ou entre páginas. Cada canhoto traz serviços com valor, total, observações e datas.
- [x] **Ajustes soltos pedidos junto**: CSV no Catálogo de Serviços e na Tabela de Preços (+ busca nesse pop-up); exclusão de despesa (admin); inversão das colunas do formulário de OS (dados gerais à esquerda, serviços à direita).
- [x] **Relatórios personalizados de OS**: extrato em PDF com filtros combináveis por período de recebimento, serviço e Cliente/Parceiro, prévia em tela, quantidade de OS listadas e valor total em R$.

## Fase 4.2 — KPIs em OS + Cliente novo herda preços ✅ concluída em 2026-08-13 (v0.11.0)

- [x] **3 cards de KPI em Ordens de Serviço** (Em Produção, Total a Receber, Entregue), respeitando o filtro de período já existente na tela.
- [x] **Cliente novo copia a tabela de preços da GRS Lab** (`preco_padrao` do catálogo) automaticamente ao cadastrar — via trigger no banco (`0009_copia_precos_cliente.sql`, precisa rodar a migration). Parceiro continua nascendo sem tabela de preços.

## Fase 4.3 — Ocultar KPIs, rodapé fixo com info da Lotus ✅ concluída em 2026-08-15 (v0.12.0)

- [x] **Ocultar valores dos KPIs** (Ordens de Serviço): toggle com ícone de olho, preferência salva no navegador.
- [x] **Rodapé da Sidebar fixo** (`AppShell` com `h-screen overflow-hidden`, só `<main>` rola) + mais informações: nº e data da atualização (`src/lib/appInfo.ts`), dados da desenvolvedora (Lotus Negócios LTDA, CNPJ, site).

## Fase 6 — Módulo Configurações ✅ concluída em 2026-08-15 (v0.13.0)

- [x] **Hub de Configurações** (`ConfiguracoesPage`, `/configuracoes`, substitui o "Em construção"): 3 cartões — Informações do Negócio (mesmo modal do atalho no Topbar), Usuários, Termos e Condições.
- [x] **Usuários** (`UsuariosPage`, `/configuracoes/usuarios`): lista `profiles` (RLS já existente desde a v0.1.0 cuida da visibilidade), editar nome/papel/ativo (só admin), e um formulário "Novo usuário" que vincula um UUID já criado no painel do Supabase a um papel — substitui o `insert` manual via SQL Editor do `SETUP.md`. Sem criação de acesso (e-mail/senha) pelo próprio NexLab — continua exigindo o painel do Supabase, decisão de arquitetura (sem backend próprio, sem expor `service_role` no navegador).
- [x] **Termos e Condições** (`TermosPage`, `/configuracoes/termos`): texto estático (Termos de Uso + tratamento de dados pessoais sob a LGPD, cobrindo nome de cliente final/paciente).

## Fase 5 — Deploy final e polish

- [ ] Domínio próprio (se o cliente quiser).
- [ ] Revisão fina de identidade visual e responsividade (mobile/tablet no balcão do laboratório).
- [ ] Code-splitting por rota (`React.lazy`) para reduzir o bundle inicial.
- [ ] Testes manuais end-to-end com o dono do GRS Lab e ajustes de usabilidade a partir do feedback real.
- [ ] `.github/workflows/release.yml` (opcional): gerar GitHub Release automaticamente a partir de tag + `CHANGELOG.md`.

## Fase 7 — Multi-tenant ✅ concluída em 2026-08-15 (v0.14.0)

Preparação pra vender o NexLab como assinatura pela landing page da Lotus, atendendo outros laboratórios além do GRS Lab.

- [x] **Isolamento de dados por empresa (tenant)**: `empresa_config` (singleton) vira `empresas` (multi-linha); toda tabela de negócio ganha `empresa_id`, preenchido automaticamente por trigger (nunca pelo payload do frontend) e travado contra alteração — RLS passa a exigir `empresa_id = current_empresa_id()` além das checagens de papel que já existiam (`0010_multi_tenant.sql`). Dado real do GRS Lab convertido em "tenant #1", sem perda.
- [x] **`numero_os` vira contador por empresa** (era sequência global) — cada cliente numera OS a partir do 1, sem vazar quantas OS os outros clientes têm.
- [x] **Runbook de provisionamento manual** (`SETUP.md` § "Provisionar uma empresa nova"): quando uma assinatura é confirmada na Lotus, criar a empresa + primeiro usuário admin via SQL Editor do Supabase — mesmo projeto Supabase compartilhado pra todos os clientes (decisão: não criar um projeto novo por cliente, esbarraria no limite de projetos gratuitos do Supabase Free).
- [ ] Landing page da Lotus com assinatura + formulário de qualificação de lead — fora deste repositório (`github.com/celestinoedu/lotus`), tratado à parte.
- [ ] Automatizar o provisionamento (ex.: Edge Function reagindo a um webhook de pagamento) — avaliado e adiado por ora, mantém "sem backend próprio".

## Fase 8 — Empresa Demonstração, canhotos legíveis e catálogo em PDF ✅ concluída em 2026-08-15 (v0.15.0)

- [x] **Empresa Demonstração**: tenant fictício (`is_demo = true`, `0011_empresa_demo.sql` + `supabase/seed_demo.sql`) com ~3 meses de dado inventado, login `teste@teste.com`/`teste123`. Toda mutação das telas operacionais (OS, Entidades, Serviços, Despesas, Contas a Receber, Tabela de Preços, Fechamento) fica só em cache do navegador nessa conta (`src/lib/demoMode.ts`) — nunca grava no banco; some ao logar de novo. Configurações fica bloqueada (toast). Link "Ver demonstração" na tela de login. Runbook em `SETUP.md`.
- [x] **Canhotos de impressão**: tipografia fixa e legível (título 18pt, corpo 12pt com negrito, rodapé 10pt, sempre preto) — grade de 4 por A4 (2×2), com dimensões físicas fixas mesmo quando há apenas uma OS.
- [x] **Catálogo de serviços em PDF**: exportação A4 com borda, por categoria, com preço, validade de 20 dias.
- [ ] Testar o provisionamento da empresa Demonstração de ponta a ponta no Supabase real (migration + seed rodados manualmente pelo responsável do projeto — feito fora deste repositório/sessão).

## Fase 9 — Módulo Estoque, Dashboard e melhorias na Lista de OS ✅ concluída em 2026-08-15 (v0.16.0)

- [x] **Lista de OS**: alinhamento fixo das tags (`align-top` nas células, nome sem quebrar linha, badges de Status da OS/Status de Pagamento sempre empilhadas na mesma posição) e linha expansível (chevron por linha, mostra itens completos/observações/forma de pagamento/data de entrega ao expandir).
- [x] **Dashboard** (`/dashboard`, item novo na Sidebar no fim antes de Configurações): indicadores reais — serviços vencendo/atrasados, produção do mês (anel de progresso), financeiro, estoque sinalizado, clientes/parceiros sem OS recente. Home continua Ordens de Serviço.
- [x] **Módulo Estoque** (`0012_estoque.sql`, `/estoque`): cadastro de insumos (quantidade, unidade, valor, local, sinalizar para compra) + ícone de Alertas no Topbar com popover dos itens sinalizados.
- [ ] Rodar `seed_demo.sql` atualizado (com os insumos fictícios da seção 5) e concluir o provisionamento do usuário `teste@teste.com` — pendente do lado do responsável do projeto (fora deste repositório/sessão).
- [x] **v0.16.1**: interface para de citar "GRS Lab" como se fosse o único cliente (login, Sidebar, Topbar, PDFs, Termos) — passa a usar o nome da própria empresa logada ou redação genérica, coerente com o multi-tenant da v0.14.0.

## Fase 10 — Error Boundary e PWA instalável ✅ concluída em 2026-08-16 (v0.16.4 / v0.17.0)

Motivado por relatos de tela em branco após login no Safari/iOS em alguns aparelhos (mais frequente após a v0.16.0) e pela dúvida de como levar o NexLab pro celular — avaliado presença em loja (Google Play/App Store) vs. PWA instalável; decisão: PWA, porque o objetivo real era só "ícone na tela + funcionar bem no celular", não descoberta via loja (usuário é sempre guiado direto pro link pela Lotus) — loja custaria US$99/ano (Apple) + US$25 único (Google) e exigiria Mac/Xcode pra build iOS, sem ganho real pro modelo de vendas atual.

- [x] **`ErrorBoundary`** (`src/components/shared/ErrorBoundary.tsx`, v0.16.4): captura erro de render não tratado, mostra tela de recuperação em vez de branco — não corrige a causa raiz do bug do Safari (ainda não reproduzida com o erro real em mãos), mas evita a tela branca silenciosa e expõe a mensagem do erro pra diagnóstico.
- [x] **PWA instalável** (v0.17.0, `vite-plugin-pwa`): manifest + service worker gerados no build, ícones a partir do `favicon.svg`, "Adicionar à Tela de Início" no Android e iOS/Safari, atualização por toast (nunca troca sozinho no meio de uma tela aberta). Sem loja de apps, sem custo, mesmo deploy no GitHub Pages.
- [x] **Navegação mobile completa + Dashboard como tela inicial no celular** (v0.17.1): `MobileNav` estava sem Estoque/Dashboard desde a v0.16.0 (adicionados só na Sidebar do computador) — corrigido, e a rota "/" agora mostra o Dashboard no celular (Ordens de Serviço continua tela inicial no computador; ganhou endereço fixo `/ordens-servico` pra nunca ficar ambígua na navegação mobile).
- [ ] Reproduzir a causa raiz do bug do Safari com o Web Inspector (precisa de um Mac disponível) e corrigir de verdade — o Error Boundary só evita a tela branca, não resolve a exceção em si.

## Fase 11 — Presença da marca no Instagram 🚧 preparada em 2026-08-18

- [x] Estratégia editorial com pilares, voz, cadência e métricas conectadas ao plano de SEO da marca.
- [x] Pacote inicial com 9 publicações, 31 peças 4:5, legendas e textos alternativos no repositório da landing (`lotus/nexlab/social`).
- [x] Fila privada no Supabase + Edge Function para publicar imagens e carrosséis pela API oficial do Instagram, com trava contra concorrência, retomada e tentativas controladas (`0013_instagram_automation.sql`).
- [x] Landing preparada com seção de personalização, FAQ preciso e pontos de entrada para o Instagram.
- [x] Perfil oficial `@nexlab.br` habilitado nos links da landing e adicionado aos dados estruturados.
- [ ] Configurar aplicativo/token na Meta, aplicar a migration/seed, publicar a Edge Function e ativar o Cron no projeto real.
- [ ] Fazer uma publicação controlada de teste antes de liberar as nove datas.

## Fase 12 — Manutenção de downloads ✅ concluída em 2026-08-19 (v0.18.1)

- [x] Restaurar todos os PDFs bloqueados pela CSP: catálogo, OS, fechamento, relatório personalizado e canhotos.
- [x] Unificar downloads de Blob e adiar a liberação da URL temporária para compatibilidade com Firefox e Safari.

## Fase 13 — Onboarding e primeiro acesso ✅ preparada em 2026-08-31 (v0.19.0)

- [x] Provisionamento interno do primeiro administrador (`provision-client`) e convite de usuários seguintes em uma única ação (`invite-user`), ambos com isolamento por empresa e segredos fora do navegador.
- [x] Kit de boas-vindas por e-mail com identidade NexLab, hiperlinks, cinco passos iniciais e instruções para instalar o PWA no Android e iPhone.
- [x] Troca obrigatória de senha no primeiro acesso e tela funcional de redefinição para o fluxo “Esqueci minha senha”.
- [x] Publicar `invite-user` e `provision-client` no projeto Supabase e cadastrar `NEXLAB_APP_URL`.
- [x] Ativar o template condicional do NexLab no Supabase sem alterar os convites do OmniX e preservar as URLs autorizadas existentes.
- [x] Cadastrar `NEXLAB_PROVISION_SECRET` e publicar o frontend v0.19.0.
- [x] Configurar SMTP autenticado da GoDaddy com remetente `lotus@lotusnegocios.com` e validar um convite real para essa identidade inédita; o teste anterior por recuperação de senha foi descartado.
- [x] Substituir o wordmark textual do convite pela arte reversa oficial do NexLab, publicada em PNG no domínio da aplicação.
- [ ] Enviar o convite da nova cliente após receber nome, e-mail e empresa/tenant corretos.

## Fase 14 — Experiência do primeiro uso ✅ concluída em 2026-09-01 (v0.20.0)

- [x] Solicitar os dados essenciais do laboratório e do responsável depois da criação da senha e antes de liberar as telas internas.
- [x] Salvar perfil pessoal e configuração do tenant em uma operação protegida e atômica.
- [x] Tornar “Meu perfil” funcional, com edição segura do nome, consulta do acesso e atalho para alterar a senha.
- [x] Evoluir “Meu Perfil” para uma página completa, exigir CPF/CNPJ por usuário e preparar plano, status da assinatura, faturas e notas fiscais.

## Revisão de coerência financeira e estoque — diagnóstico em 2026-09-18

- [x] Conferir a versão publicada v0.23.0 (commit `99c928f`) pelo deploy e pelo aplicativo em demonstração.
- [x] Registrar [20 achados, regras propostas e critérios de aceite](./auditoria-logica-v0.23.0.md), preservando o formato dos cadastros atuais.
- [x] Reproduzir na demonstração a cobrança que permanece após a OS voltar para produção e o erro ao limpar o mês do fechamento.
- [x] Reprecificar os itens ao trocar o Cliente/Parceiro e preservar valores ajustados à mão (F17, v0.27.1).
- [ ] Corrigir transações, sincronização, preservação de recebimentos e fechamento por empresa/mês.
- [ ] Adicionar competência, vencimento e pagamento às despesas com tratamento explícito do histórico incompleto.
- [ ] Implementar período e mini extrato no Dashboard e fechamento gerencial por competência.
- [ ] Integrar baixa opcional de estoque por item de OS, com movimentos, concorrência e devolução/perda.

## Painel administrativo de assinaturas ✅ concluída em 2026-10-10 (v0.25.0)

- [x] Substituir a primeira versão do painel (CRM, SMTP, MFA, cron — nunca aplicada em produção; arquivada fora do repositório) por uma versão enxuta só com SQL + RLS.
- [x] Tabela `assinaturas`, lista `platform_admins` e funções `admin_*` (migration `0025`), testadas em Postgres local.
- [x] Painel `/#/admin` com indicadores, filtros, registrar/desfazer pagamento e configuração por cliente.
- [x] Pop-up diário e tarja fixa no rodapé para mensalidade perto do vencimento ou em atraso.
- [x] Rodar a migration `0025` no Supabase, cadastrar a conta da Lotus em `platform_admins` e publicar o frontend (v0.25.0).

## Mensalidade pelo Mercado Pago ✅ concluída em 2026-10-10 (v0.26.0)

- [x] Checkout Pro (Pix, cartão, boleto) quitando todas as mensalidades em aberto e débito automático no cartão (assinatura), na conta PJ da Lotus.
- [x] Edge Functions `mercadopago-pagamento` e `mercadopago-webhook` (assinatura secreta + reconsulta na API, baixa idempotente) e migration `0026`.
- [x] Histórico de faturas com parcelas em aberto, lista no celular e avisos com o total devido.
- [x] Aplicação, webhook e secrets configurados; migration `0026` aplicada; funções e frontend publicados.
- [x] Teste real com um Pix de R$ 1,00: checkout, webhook e baixa automática confirmados.
- [ ] Teste real da ativação do débito automático.

## Bloqueio por inadimplência e não pagantes ✅ concluída em 2026-10-10 (v0.27.0)

- [x] Bloqueio no banco após a tolerância (padrão 5 dias, ajustável por cliente), com tela "Acesso suspenso" e desbloqueio automático ao pagar (migration `0027`).
- [x] Tipo de assinatura pagante / não pagante, com motivo interno só no painel.
- [x] Mercado Pago em nova aba, com confirmação automática no NexLab.
- [x] Rodar a migration `0027` no Supabase (confirmado em 2026-10-18: já estava aplicada; rodar de novo dá "column dias_tolerancia already exists").

## Cadastro de serviços na OS ✅ concluída em 2026-10-18 (v0.27.1)

- [x] Eliminar linhas ocultas sem serviço ao abrir uma Nova OS depois de outra (causa das linhas duplicadas e do erro "Invalid input" ao salvar).
- [x] "Adicionar serviço" cria uma única linha e foca a lista de serviços; Tab e digitação funcionam nas listas pesquisáveis.
- [x] Preço do Parceiro vindo da tabela de preços; valores manuais preservados; Enter não salva a OS sem querer.
- [x] Suíte E2E (Playwright) na conta demonstração cobrindo teclado, preços, salvamentos seguidos, edição e celular.
- [x] Versionar a migration `0024` (cópia de preços restrita ao tenant).
- [x] Aplicar no Supabase as migrations `0024`, `0028`, `0029` e `0030` (2026-10-18; conferência com `supabase/diagnostico_migrations.sql`).

## Despesas por mês ✅ concluída em 2026-10-18 (v0.28.0)

- [x] Categoria Fixa/Variável, status Pago/Pendente e data de pagamento (migration `0029`).
- [x] Tela por mês com totais Total/Pago/A pagar, filtros, botão Pagar e lançamento das fixas do mês anterior.
- [x] Fechamento Financeiro e Dashboard somando só despesas pagas, pelo mês do pagamento.
- [ ] Vencimento separado da data de competência (achado F08 completo).

## Relatórios por data de entrega ✅ concluída em 2026-11-04 (v0.29.0)

- [x] Coluna "Entrega" no Relatório personalizado de OS (tela e PDF), com data prevista "(prev.)" como alternativa.
- [x] Relatório por Cliente/Parceiro "Por período" com escolha entre data de recebimento (padrão) e data de entrega.

## Relatório de Cliente/Parceiro por serviço ✅ concluída em 2026-11-28 (v0.30.0)

- [x] PDF do Relatório por Cliente/Parceiro e do Relatório de Fechamento com uma linha por serviço (quantidade, valor unitário e valor), desconto e total por OS.

## Ideias para avaliar depois (fora do escopo atual, não implementar sem pedir)

- App nativo em loja (Play Store/App Store) via Capacitor, caso o modelo de vendas mude e passe a depender de descoberta pela loja — custo recorrente de US$99/ano (Apple) + build iOS exige Mac/Xcode.
- Notificações automáticas (e-mail/WhatsApp) de prazo próximo.
- Exportação de relatórios em Excel além de PDF.
