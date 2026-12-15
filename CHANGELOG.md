# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), versionamento [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Adicionado
- Piloto de integração via MCP para cadastrar e consultar Ordens de Serviço e serviços. As conexões são individuais, expiram e podem ser revogadas.

### Corrigido
- O menu da conta recebe toques no celular mesmo sobre o Dashboard. O painel administrativo confirma a permissão ao abrir e oferece nova tentativa quando a verificação falha.

## [0.31.0] - 2026-12-05 — Valores financeiros escondidos por padrão

### Adicionado
- **Valores financeiros escondidos por padrão**: ao abrir o aplicativo, os valores começam escondidos (••••) nas Ordens de Serviço e no card Financeiro do Dashboard. O botão de olho revela temporariamente, e a preferência de cada usuário ("Mostrar valores financeiros por padrão") fica em Meu Perfil, valendo em qualquer aparelho (migration `0031`).

### Alterado
- **Preferência de exibição sai do navegador e vai para o banco**: antes, a escolha do olho ficava só no `localStorage` daquele aparelho; agora fica no perfil do usuário (`profiles.mostrar_valores`, RPC `update_my_mostrar_valores`), com o botão de olho e a configuração em Meu Perfil usando o mesmo controle. Na demonstração, a preferência vale só para a sessão.

## [0.30.0] - 2026-11-28 — Relatório de Cliente/Parceiro com o valor de cada serviço

### Alterado
- **Relatório por Cliente/Parceiro e Relatório de Fechamento detalhados por serviço**: o PDF mostra uma linha por serviço da OS, com quantidade, valor unitário e valor (ou comissão, para parceiros). OS com mais de um serviço, desconto ou cancelada ganham a linha "Total da OS"; o desconto aparece em linha própria. Cada OS fica inteira na mesma página e o total geral não muda.
- Nomes de pacientes e serviços no PDF quebram a linha entre palavras, sem hifenizar.

## [0.29.0] - 2026-11-04 — Relatórios por data de entrega

### Adicionado
- **Data de entrega no Relatório personalizado de OS** (tela e PDF): nova coluna "Entrega" ao lado de "Recebimento". Sem entrega registrada, mostra a data prevista marcada como "(prev.)".
- **Fechamento por data de entrega** no Relatório por Cliente/Parceiro: no formato "Por período", o usuário escolhe se o período considera a data de recebimento (padrão, como antes) ou a data de entrega. Por entrega, OS ainda não entregues ficam de fora; o PDF indica qual data foi usada.

## [0.28.0] - 2026-10-18 — Despesas por mês, categoria e status

### Adicionado
- **Despesas controladas por mês**: a tela abre no mês atual, com navegação entre meses e totais do mês (Total, Pago e A pagar).
- **Categoria Fixa ou Variável** em cada despesa. O campo livre anterior continua como "Subcategoria" (Material, Aluguel...).
- **Status Pago ou Pendente**, com a data do pagamento e o botão "Pagar" direto na lista. Despesas já lançadas ficam como pagas (migration `0029`).
- **Lançar despesas fixas do mês anterior** no mês atual, como pendentes, em um clique e sem duplicar.

### Alterado
- Fechamento Financeiro e Dashboard passam a considerar só as despesas **pagas**, pelo mês do pagamento. Despesas pendentes não contam como dinheiro que saiu.

## [0.27.3] - 2026-10-18 — Pagamento em lote seguro e testes automatizados

### Corrigido
- **Pagamento em lote**: só são pagas as contas selecionadas que continuam visíveis e abertas. Antes, uma conta escondida por um filtro (ou paga por outra pessoa) entrava junto. A barra e a confirmação mostram a quantidade e o total.
- **Lista de OS atualizada após baixa**: marcar como paga, reabrir ou cancelar uma conta recarrega também as Ordens de Serviço, que mostravam o status de pagamento antigo.
- **OS de cadastro inativado**: ao editar uma OS ligada a um Cliente/Parceiro ou serviço inativado, os campos mostram o cadastro (marcado como Inativo) em vez de ficarem vazios, e um Parceiro inativo continua com a comissão.

### Adicionado
- Testes automatizados no repositório (`tests/`): `npm run test:e2e` (telas, na conta demonstração) e `npm run test:db` (RLS, triggers e regras num Postgres local). Ver `tests/README.md`.

## [0.27.2] - 2026-10-18 — Integridade financeira e desempenho

### Desempenho
- **Abertura mais leve**: cada tela é baixada só quando aberta. O primeiro acesso baixa ~25% menos JavaScript (1.142 KB → 861 KB). Se o app estiver aberto durante uma publicação, ele se recarrega sozinho uma vez para buscar a tela nova.
- **Consultas protegidas mais rápidas** (migration `0030`): as regras de acesso por laboratório passam a ser avaliadas uma vez por consulta, e não linha a linha. Em teste com 30 mil OS, a lista de OS de um laboratório caiu de ~740 ms para ~130 ms no banco.

### Corrigido
- **Fechamento Financeiro de vários laboratórios no mesmo mês**: o banco aceitava um único fechamento por mês para todo o sistema — o primeiro laboratório a fechar um mês impedia os demais. Passa a ser um fechamento por empresa e mês (migration `0028`).
- **Recebimento preservado**: editar uma OS cuja conta já foi paga não altera mais o valor recebido. Cobrança aberta de uma OS que volta para produção ou é cancelada fica suspensa e é reaberta se a OS for entregue de novo (migration `0028`).
- **Fechamento com falha de leitura**: se contas, despesas ou fechamentos não carregarem, a tela avisa e não permite fechar o mês com valores zerados.
- **Limpar o mês no Fechamento** não derruba mais a tela.

### Segurança
- A função interna de sincronização de Contas a Receber deixa de ser chamável pela API (migration `0028`): antes, quem tivesse o identificador de uma OS podia recalcular a cobrança de outro laboratório.
- Número da Nota de Serviço passa a ser único por empresa, não no sistema inteiro (migration `0028`).
- **Cópia de preços restrita à empresa** (migration `0024`): ao cadastrar um Cliente, a tabela de preços passa a copiar só os serviços do catálogo da própria empresa. Antes, a função do trigger (`security definer`) ignorava a RLS e inseria linhas apontando para serviços de outros laboratórios.

## [0.27.1] - 2026-10-18 — Cadastro de serviços na OS

### Corrigido
- **Linhas de serviço duplicadas e erro ao salvar a OS**: ao abrir uma Nova OS logo depois de criar ou editar outra com vários serviços, o formulário reaproveitava dados da OS anterior e criava linhas ocultas sem serviço. Elas apareciam todas de uma vez no próximo "Adicionar serviço" e impediam o salvamento com uma mensagem técnica ("Invalid input"). O preço sugerido agora é aplicado só sobre o formulário atual, e linhas incompletas são descartadas ao salvar.
- **"Adicionar serviço" cria uma única linha**: duplo clique, Enter segurado ou cliques repetidos levam o foco à linha em branco existente, em vez de criar várias. Uma linha em branco sobrando não bloqueia mais o salvamento.
- **Navegação com Tab nos serviços**: ao adicionar um serviço, o foco vai para a lista de serviços da nova linha (antes pulava direto para "Cor"). Com a lista focada, basta digitar para buscar; Tab escolhe a opção destacada e segue para o próximo campo, e Shift+Tab volta. Vale também para a escolha do Cliente/Parceiro.
- **Preço da tabela do Parceiro**: o item da OS passa a trazer o Preço do Parceiro cadastrado na tabela de preços (antes vinha o preço padrão do catálogo), junto da comissão. O campo foi renomeado para "Preço parceiro".
- **Valor ajustado à mão é mantido**: incluir outro serviço não recalcula mais os valores já editados nas outras linhas. Trocar o Cliente/Parceiro continua recalculando pela tabela da nova entidade, inclusive na edição de uma OS.
- **Enter não salva a OS sem querer**: num campo do formulário, Enter avança para o próximo campo, como o Tab. Para salvar, use o botão Salvar.
- Notebooks com tela sensível ao toque passam a usar a lista suspensa com teclado, em vez da janela de seleção feita para celular.
- Mensagens padrão de validação em português.

## [0.27.0] - 2026-10-10 — Bloqueio por inadimplência e assinantes não pagantes

### Adicionado
- **Bloqueio por falta de pagamento**: passados os dias de tolerância (padrão 5, ajustável por cliente no painel), o laboratório perde o acesso operacional e vê só a tela "Acesso suspenso" com o pagamento. O bloqueio é aplicado no banco (`is_active_user`/`is_admin_user`), e o acesso volta sozinho assim que o pagamento é confirmado. Migration `0027`.
- **Tipo de assinatura** no painel: pagante ou não pagante (parceria/cortesia), com motivo interno visível só para a Lotus. Não pagantes não recebem cobrança, aviso nem bloqueio.
- Avisos de atraso com contagem regressiva para o bloqueio.

### Alterado
- O Mercado Pago abre em nova aba e o NexLab confirma o pagamento sozinho, sem depender da volta pela tela do QR Code.

## [0.26.0] - 2026-10-10 — Mensalidade pelo Mercado Pago

### Adicionado
- **Pagamento da mensalidade pelo Mercado Pago**: em Meu Perfil, o cliente paga por Pix, cartão ou boleto (Checkout Pro), quitando de uma vez todas as mensalidades em aberto, ou ativa o débito automático no cartão. Um webhook confirma o pagamento e dá a baixa automaticamente. Edge Functions `mercadopago-pagamento` e `mercadopago-webhook`, migration `0026`. Ver `docs/mercado-pago.md`.
- Histórico de faturas mostra as mensalidades em aberto (pendentes e vencidas) junto das pagas, com lista própria no celular.
- Painel: selo de débito automático, forma de pagamento de cada baixa e valor em atraso considerando todas as parcelas vencidas.
- Tela "Painel restrito à Lotus" quando uma conta sem acesso abre `/#/admin`, no lugar do redirecionamento silencioso.

### Alterado
- Com débito automático ativo, o cliente só recebe aviso em caso de atraso (ex.: cartão recusado).

## [0.25.0] - 2026-10-10 — Painel administrativo de assinaturas

### Adicionado
- **Painel administrativo de assinaturas** (`/#/admin`), exclusivo da Lotus: lista as empresas clientes com mensalidade, próximo vencimento e situação; configura valor, vencimento e antecedência do aviso; registra pagamentos (avançando o vencimento para o mês seguinte) e desfaz o último pagamento. Acesso controlado pela tabela `platform_admins` e por funções protegidas no banco (migration `0025`). Ver `docs/painel-admin.md`.
- **Avisos de mensalidade para o cliente**: pop-up uma vez por dia e tarja fixa no rodapé quando a mensalidade está perto do vencimento ou em atraso. Meu Perfil passa a mostrar o valor mensal e o próximo vencimento.

## [0.24.0] - 2026-09-24 — Clareza dos totais e formulário de OS

### Adicionado
- Botões de informação nos indicadores de OS, Contas a Receber, extrato, Dashboard, Despesas, Fechamento e total do formulário, com regras de cálculo, datas e filtros.

### Corrigido
- Nova OS ampliada, com cabeçalho e ações fixos, conteúdo rolável e navegação por teclado na ordem visual.
- Listas pesquisáveis alinhadas ao campo com compensação do zoom de 80% e altura limitada ao espaço disponível.
- Rótulo de Contas a Receber acompanha o filtro de status, distinguindo saldo pendente e recebido.
- Valor de um serviço na Nova OS usa primeiro a tabela do Cliente/Parceiro e recorre ao preço padrão do catálogo quando não há entidade ou preço específico, inclusive se a entidade for escolhida depois do serviço.

## [0.23.0] - 2026-09-17 — Relatórios para Clientes e Parceiros

### Adicionado
- **Relatório por Cliente/Parceiro**: o relatório por período ou por OS selecionadas agora aceita também cadastros do tipo Cliente, tanto pelo hub de Relatórios quanto pelo extrato do cadastro. Os valores seguem a regra existente: valor cheio para Cliente e comissão para Parceiro.

### Corrigido
- **Lista de OS no celular**: as colunas de status, pagamento, datas e valor ganharam espaço mínimo suficiente para impedir que textos se sobreponham durante a rolagem horizontal.

## [0.22.1] - 2026-09-17 — Totais consistentes

### Corrigido
- **Total da Lista de OS**: o terceiro card agora soma exatamente as OS exibidas após os filtros de mês, busca e status, em vez de mostrar um saldo de Contas a Receber sem relação direta com a tabela.
- **Regra única de somatória**: Lista de OS, extrato de Clientes/Parceiros, Dashboard e relatórios usam a mesma regra — valor cheio para Cliente, comissão para Parceiro, OS cancelada valendo zero e total nunca negativo.
- **Produção do Dashboard**: OS canceladas deixam de entrar na quantidade do mês e no denominador do percentual concluído.

## [0.22.0] - 2026-09-16 — Fechamento e financeiro

### Adicionado
- **Reabertura do fechamento financeiro**: administradores podem reabrir um mês fechado, corrigir lançamentos com os totais ao vivo e fechá-lo novamente.
- **Receita bruta na Visão Geral**: o card Financeiro passa a exibir a soma de todas as OS não canceladas do mês, sem confundir produção com saldo de contas já entregues.

### Corrigido
- **Status financeiro da OS e da conta**: mudanças explícitas de pagamento agora são sincronizadas nos dois sentidos. A migração corrige também contas históricas abertas cuja OS já estava marcada como paga, incluindo o caso reportado da OS #4857.

## [0.21.3] - 2026-09-15 — Busca de OS no relatório

### Adicionado
- **Busca de Ordens de Serviço**: o relatório de parceiros agora permite localizar OS por número, cliente final, paciente ou serviço. A tela mostra a quantidade encontrada, preserva seleções fora do filtro e permite selecionar ou limpar somente as OS visíveis.

## [0.21.2] - 2026-09-15 — Modal de relatório ampliado

### Alterado
- **Relatório de Parceiros quase em tela inteira**: o pop-up passa a ocupar toda a área útil do computador, mantendo apenas margens externas pequenas. No celular, continua praticamente em tela cheia, com conteúdo rolável e ações fixas.

## [0.21.1] - 2026-09-15 — Seleção de Ordens de Serviço

### Corrigido
- **Relatório de Parceiros por seleção**: a escolha passa a ser feita por Ordens de Serviço do parceiro, exibindo número, data, status, cliente/paciente e serviços de cada OS. O PDF inclui todos os itens das OS marcadas. O pop-up também foi ampliado e otimizado para uso em celular, com conteúdo rolável e ações sempre visíveis.

## [0.21.0] - 2026-09-15 — Relatórios de parceiros

### Adicionado
- **Central de perfil e cobrança**: “Meu Perfil” agora é uma página responsiva com dados pessoais, CPF/CNPJ obrigatório, plano, status da assinatura e histórico de faturas/notas fiscais.
- **Relatório de Parceiros**: nova opção no hub de Relatórios para gerar PDF por período personalizado (até 30 dias), mensal, semestral ou anual, ou apenas com os serviços selecionados. O mesmo seletor de serviços também está disponível diretamente no extrato de cada parceiro.

### Corrigido
- **Menu das iniciais**: o menu da conta ganhou um visual mais completo e passa a abrir ancorado logo abaixo do avatar, inclusive em telas com zoom e no celular.

## [0.20.2] - 2026-09-02 — Convites sem tela branca

### Corrigido
- **Primeiro acesso pelo convite**: o token devolvido pelo Supabase é consumido antes de iniciar o `HashRouter`, eliminando o conflito de fragmento que deixava a tela totalmente branca. Convites válidos seguem para a criação de senha; links inválidos ou expirados mostram uma orientação clara para solicitar outro convite.
- **Rotas inválidas**: qualquer endereço desconhecido volta para o login em vez de renderizar uma página vazia.

## [0.20.1] - 2026-09-01 — Saldo a receber conciliado

### Corrigido
- **Saldo a receber conciliado**: Lista de OS, Dashboard e Contas a Receber passam a exibir o mesmo saldo de contas abertas de OS entregues; OS ainda em produção deixam de ser misturadas ao saldo financeiro.
- **Contas zeradas ou desatualizadas**: o banco recalcula a conta após salvar os itens e mantém valor, entidade e mês sincronizados quando uma OS entregue é corrigida. A migration também repara os registros históricos divergentes sem alterar baixas, cancelamentos ou datas de pagamento.

## [0.20.0] - 2026-09-01 — Primeiro acesso guiado

### Adicionado
- **Nº OS**: campo opcional próprio para o número informado pelo cliente, disponível no cadastro e na busca. Nove números históricos anotados no formato `os; número` foram recuperados das observações.
- **Kit de boas-vindas**: novos usuários recebem um convite com identidade NexLab, hiperlinks, cinco passos iniciais e instruções de instalação no celular para Android e iPhone.
- **Senha no primeiro acesso**: o convite obriga cada pessoa a criar sua própria senha antes de liberar as telas internas; a mesma tela conclui a recuperação de senha.
- **Convite em uma ação**: administradores cadastram nome, e-mail e papel em Configurações; uma Edge Function autenticada cria o acesso e o perfil na empresa correta sem expor a chave privilegiada.
- **Primeiro administrador do cliente**: provisionamento interno protegido por segredo cria o tenant, vincula a pessoa responsável e envia o mesmo kit de boas-vindas desde o primeiro acesso.
- **Configuração no primeiro acesso**: após criar a senha, o administrador confirma nome do laboratório, responsável, telefone, e-mail, documento e endereço antes de acessar as áreas internas.
- **Meu perfil funcional**: o menu do avatar permite alterar o nome pessoal, consultar e-mail e nível de acesso e seguir para a troca de senha.

### Alterado
- **Logo oficial no e-mail de boas-vindas**: o cabeçalho agora usa a arte reversa oficial do NexLab, servida pelo próprio domínio em PNG para maior compatibilidade com clientes de e-mail.
- **Nº Registro sequencial e imutável**: novos registros recebem o próximo número de forma atômica pelo contador da empresa. Os números já existentes foram mantidos, e a interface não permite mais editar o identificador interno.
- **Referência única nas telas e documentos**: listas, Kanban, PDFs, relatórios e canhotos mostram somente o Nº OS quando informado; sem ele, mostram o Nº Registro interno.
- **Convites sempre em português**: assunto e conteúdo alternativo do template deixam de usar textos padrão em inglês. O kit de boas-vindas só pode ser testado por um convite real para uma identidade inédita, nunca pelo fluxo “Reset your password”.
- **Remetente oficial**: mensagens de autenticação passam pelo SMTP autenticado da GoDaddy como `Lotus Negócios <lotus@lotusnegocios.com>`, compartilhado de forma neutra com os produtos que usam o mesmo projeto Supabase.

## [0.18.1] - 2026-08-19 — Downloads de PDF restaurados

### Corrigido
- **Todos os downloads de PDF**: a política de segurança agora permite somente a execução WebAssembly exigida pelo `@react-pdf/renderer` e a leitura do módulo embarcado em `data:`, restaurando catálogo, PDF da OS, fechamento, relatório personalizado e canhotos.
- **Downloads em Firefox e Safari**: PDFs e CSVs passam por um utilitário único que só libera a URL temporária depois que o navegador iniciou a transferência, evitando cancelamento por revogação imediata.

## [0.18.0] - 2026-08-18 — Segurança, relatórios e proteção autoral

### Adicionado
- **Relatórios personalizados de OS**: nova ferramenta no hub de Relatórios com filtros combináveis por período de recebimento, serviço e Cliente/Parceiro, prévia das OS encontradas e download de extrato em PDF. A tela e o documento mostram a quantidade de OS listadas e seu valor total em reais.
- **Automação editorial do Instagram da NexLab**: fila privada `instagram_publicacoes`, reserva transacional contra duplicidade, Edge Function para imagens e carrosséis via API oficial do Instagram, três tentativas com retomada e runbook de ativação. Tokens ficam somente nos secrets do Supabase.
- **Guia para registro do NexLab no INPI**: instruções em `docs/registro-inpi.md` para depósito autônomo, incluindo titularidade, certificado ICP-Brasil, preparação do arquivo técnico, hash SHA-512, GRU e acompanhamento.

### Alterado
- **Densidade responsiva global em 80%**: o app agora adota nativamente a escala que antes precisava ser aplicada manualmente pelo zoom do navegador, em desktop e mobile. Classes próprias de viewport compensam a escala e mantêm login, carregamento, erros e área autenticada ocupando exatamente 100% da largura e altura disponíveis.
- **Aviso de propriedade intelectual**: a tela pública de login e o rodapé interno passam a exibir “© 2026 Lotus Negócios LTDA · Software proprietário · Todos os direitos reservados.”

### Corrigido
- **Canhotos de impressão com dimensão fixa**: a folha A4 agora usa uma grade de 4 posições (2×2), com largura, altura e tipografia fixas. Imprimir apenas uma OS não expande mais o canhoto para ocupar a folha inteira.
- **Valor do relatório personalizado por serviço**: ao filtrar um serviço, os valores por linha e o total do extrato agora somam exclusivamente os itens daquele serviço (considerando suas quantidades), em vez do valor integral das OS que o contêm. A mesma regra é usada na prévia e no PDF.
- **“A receber” do Dashboard alinhado às OS**: o indicador agora soma todas as OS com pagamento pendente e não canceladas, inclusive as ainda em produção, usando a mesma regra do KPI “Total a Receber” da Lista de OS. Antes ele consultava apenas contas já geradas por OS entregues e mostrava um valor artificialmente menor.

## [0.17.1] - 2026-08-16 — Navegação mobile completa + Dashboard como tela inicial no celular

### Corrigido
- **`MobileNav` estava desatualizado desde a v0.16.0**: "Estoque" e "Dashboard" tinham sido adicionados à Sidebar do computador, mas nunca à navegação mobile — ficavam inacessíveis por toque, só chegando lá por URL direta. As 10 telas do sistema agora existem nas duas navegações.

### Adicionado
- **Dashboard vira a tela inicial ("/") só no celular** — no computador continua Ordens de Serviço, sem mudança (`HomeRoute` em `src/app/routes.tsx`, decide por `useIsMobile`, mesmo breakpoint `md` do Tailwind já usado no layout). É também o que abre ao tocar o ícone do PWA instalado. Ordens de Serviço nunca sai do celular: ganhou um endereço fixo, `/ordens-servico`, com aba própria e estável na navegação mobile — só o conteúdo de "/" muda por tamanho de tela, a lista de OS em si não.

## [0.17.0] - 2026-08-16 — NexLab instalável como PWA (ícone na tela, sem loja de apps)

### Adicionado
- **`vite-plugin-pwa`**: gera `manifest.webmanifest` + service worker no build (`npm run build`), permitindo "Adicionar à Tela de Início" no Android e no iOS/Safari — abre em tela cheia, com ícone próprio, sem barra do navegador. Sem loja de apps, sem custo, mesmo código e mesmo deploy no GitHub Pages (decisão registrada na conversa: objetivo era só "ícone + funcionar bem no celular", não presença em loja — ver `docs/roadmap.md`).
- Ícones do app (`pwa-192x192.png`, `pwa-512x512.png`, ícone maskable, `apple-touch-icon-180x180.png`, `favicon.ico`) gerados a partir do `favicon.svg` já existente via `@vite-pwa/assets-generator` (`pwa-assets.config.ts` — reexecutar `npx pwa-assets-generator` se o favicon mudar; a ferramenta não fica instalada permanentemente, só `vite-plugin-pwa` é dependência real do projeto).
- Tags de iOS em `index.html` (`apple-mobile-web-app-capable`, `apple-touch-icon`, `theme-color`) — o Safari não lê o `manifest.webmanifest` tão bem quanto o Chrome/Android pra "Adicionar à Tela de Início".
- `src/lib/pwa.ts`: registra o service worker com `registerType: 'prompt'` — quando há uma versão nova, mostra um toast ("Nova versão do NexLab disponível") em vez de trocar sozinho no meio de uma tela aberta; só atualiza quando o usuário clicar em "Atualizar".
- O service worker só cacheia o "esqueleto" do app (JS/CSS/HTML/ícones/fontes) — chamadas ao Supabase (outra origem) nunca passam pelo cache do service worker, sempre buscam dado fresco do banco.

## [0.16.4] - 2026-08-16 — Error Boundary global (evita tela em branco em erro de render)

### Adicionado
- **`ErrorBoundary`** (`src/components/shared/ErrorBoundary.tsx`), montado no ponto mais alto da árvore (`main.tsx`, envolvendo `<App />`): captura qualquer erro não tratado durante o render e mostra uma tela amigável ("Algo deu errado nesta tela", com botões "Tentar novamente" e "Recarregar página" e os detalhes técnicos do erro em um `<details>`) em vez de deixar o React desmontar tudo e sobrar uma tela em branco sem nenhum aviso.
- Motivado por relatos de tela em branco após o login no Safari/iOS (em alguns aparelhos, piorou na v0.16.0) — investigação descartou o problema de cache do `index.html` do GitHub Pages já corrigido na v0.7.5 (a tela de login carregava normalmente; o branco só aparecia depois, ao renderizar a área logada), apontando para uma exceção de render não capturada. O Error Boundary não corrige a causa raiz (ainda não reproduzida com o erro real em mãos), mas elimina a experiência de tela branca e expõe a mensagem do erro pra diagnóstico, inclusive em aparelhos sem acesso a DevTools.

## [0.16.3] - 2026-08-15 — Corrige número de versão exibido no rodapé da Sidebar

### Corrigido
- `src/lib/appInfo.ts` (`APP_VERSION`, mostrado como "Atualização nº" no rodapé da Sidebar) estava esquecido em `0.13.0` desde o início desta sessão — os bumps de versão foram feitos só em `package.json`, não neste arquivo separado. Atualizado pra `0.16.3` e sincronizado com o `package.json` daqui em diante.

## [0.16.2] - 2026-08-15 — Corrige alinhamento de verdade na Lista de OS

### Corrigido
- O `align-top` da v0.16.0 tinha sido aplicado no `<tr>`, mas `vertical-align` só tem efeito em célula (`<td>`) — na prática não fazia nada, por isso o alinhamento continuava inconsistente. Aplicado corretamente em cada `<td>` agora.
- Tabela passa a usar `table-fixed` + `<colgroup>` com largura fixa por coluna — as colunas não mudam mais de largura de acordo com o conteúdo de cada OS, então nunca mais desalinham entre linhas.
- **Status da OS e Status de Pagamento viram duas colunas de verdade** ("Status OS" e "Pagamento"), cada uma com seu próprio cabeçalho — antes eram duas badges dentro de uma coluna só.

## [0.16.1] - 2026-08-15 — Remove menções fixas a "GRS Lab" da interface

### Alterado
- **Textos da interface deixam de citar "GRS Lab" como se fosse o único cliente do sistema** (login, Sidebar, Topbar, cabeçalho dos PDFs, Termos e Condições) — reflexo direto da v0.14.0 (multi-tenant): esses textos agora usam o nome da própria empresa logada (`empresas.nome_fantasia`, via `useEmpresaConfig`) ou uma redação genérica, nunca mais um nome de cliente fixo no código. Termos e Condições (`TermosPage`) passa a citar dinamicamente o nome do laboratório logado como responsável pelo tratamento de dados (LGPD), em vez de sempre "GRS Lab".

## [0.16.0] - 2026-08-15 — Módulo Estoque, Dashboard e melhorias na Lista de OS

### Adicionado
- **Módulo Estoque** (`/estoque`, `0012_estoque.sql`): cadastro simples de insumos (nome, categoria, quantidade, unidade, valor unitário, local do estoque) com opção manual de "sinalizar para compra". Segue o mesmo padrão multi-tenant/RLS de `despesas` (qualquer usuário ativo cria/edita, exclusão só admin).
- **Ícone de Alertas no Topbar**: sino ao lado do botão "Informações do negócio", com contador e popover listando os insumos sinalizados para compra, linkando pra `/estoque`.
- **Dashboard** (`/dashboard`, novo item na Sidebar, no fim antes de Configurações — Ordens de Serviço continua sendo a Home): indicadores reais do negócio — serviços vencendo/atrasados, produção do mês (com anel de progresso), financeiro (a receber/recebido/despesas do mês), estoque sinalizado e clientes/parceiros sem OS recente. Substitui o placeholder que existia desde a Fase 1 e nunca tinha rota.
- **Linha expansível na Lista de OS**: um chevron por linha mostra, ao expandir, a lista completa de serviços (com cor/arco/valor), observações, forma de pagamento e data de entrega real.

### Alterado
- **Lista de OS**: alinhamento das tags corrigido (células com `align-top`, nome do cliente/parceiro sem quebrar linha, badges de Status da OS e Status de Pagamento sempre empilhadas na mesma posição) — antes a distância entre as tags variava de linha pra linha dependendo de quanto texto quebrava em cada célula.

## [0.15.0] - 2026-08-15 — Empresa Demonstração, canhotos legíveis e catálogo em PDF

### Adicionado
- **Empresa Demonstração** (`0011_empresa_demo.sql` + `seed_demo.sql`): tenant fictício pra prospects testarem o NexLab — login `teste@teste.com`/`teste123`, ~3 meses de OS/clientes/parceiros/financeiro inventados. Nenhuma escrita chega ao banco nessa conta: todo hook de mutação (OS, Entidades, Serviços, Despesas, Contas a Receber, Tabela de Preços, Fechamento) passa a checar `is_demo` e, se for o caso, aplica a alteração só no cache do TanStack Query (`src/lib/demoMode.ts`) — some ao recarregar ou logar de novo. Configurações (Usuários, Dados da empresa, Termos) fica bloqueada nessa conta. Link "Ver demonstração" na tela de login entra direto. Runbook de provisionamento em `SETUP.md`.
- **Catálogo de serviços em PDF** (`ServicosPage` → "Baixar catálogo (PDF)"): exportação A4 com borda, organizada por categoria, formato lista com preço, cabeçalho com dados da empresa e nota de validade de 20 dias.

### Alterado
- **Canhotos de impressão**: tipografia fixa e legível (título 18pt, corpo 12pt com negrito nos dados importantes, rodapé 10pt, sempre preto) — grade de 6 canhotos por A4 (2×3) já era fixa, só a fonte estava pequena demais pra imprimir.
- Campo "Cor" do item de OS renomeado para "Cor / Dente" (formulário e PDF da OS).
- `AuthProvider` limpa todo o cache do TanStack Query numa troca de sessão (login/logout/troca de conta) — evita reaproveitar dado de outro tenant ou de uma sessão demo anterior.

## [0.14.0] - 2026-08-15 — Multi-tenant: NexLab passa a atender vários clientes

### Adicionado
- **Isolamento de dados por empresa (tenant)**: `empresa_config` (singleton) vira `empresas` (multi-linha, uma por cliente); toda tabela de negócio ganha `empresa_id`, preenchido automaticamente por trigger no banco (nunca pelo payload do frontend) e travado contra alteração posterior — a RLS passa a exigir `empresa_id = current_empresa_id()` em toda policy, além das checagens de papel que já existiam (`0010_multi_tenant.sql`). O dado real do GRS Lab foi convertido em "tenant #1" pela própria migration, sem perda.
- **Runbook de provisionamento de cliente novo** (`SETUP.md` § "Provisionar uma empresa nova"): passo a passo manual via SQL Editor do Supabase pra quando uma assinatura for confirmada na landing page da Lotus — continua um único projeto Supabase compartilhado por todos os clientes, não um projeto por cliente.

### Alterado
- **`numero_os` deixa de ser sequência global** e vira contador por empresa (`empresas.proximo_numero_os`) — cada cliente numera suas OS a partir do 1; a numeração do GRS Lab continua de onde estava, sem reiniciar.
- **Upload do logo do negócio** passa a gravar num caminho prefixado por empresa dentro do bucket `logos` (`${empresaId}/logo-*`).

## [0.13.0] - 2026-08-15 — Módulo Configurações: Usuários e Termos/LGPD

### Adicionado
- **Configurações** (`/configuracoes`, substitui o "Em construção"): vira um hub com 3 áreas — Informações do Negócio (mesmo modal de sempre), **Usuários** e **Termos e Condições**.
- **Usuários** (`/configuracoes/usuarios`): lista quem tem acesso ao NexLab (nome, papel, ativo/inativo). Admin pode editar nome/papel/status de qualquer usuário e "vincular" um usuário novo (cola o UUID criado no painel do Supabase + nome + papel) — substitui o passo manual de SQL do `SETUP.md`. Criar o acesso (e-mail/senha) em si continua no painel do Supabase — decisão de arquitetura, o NexLab não expõe a chave `service_role` no navegador.
- **Termos e Condições** (`/configuracoes/termos`): texto estático com Termos de Uso e tratamento de dados pessoais sob a LGPD (nome de cliente final/paciente processado nas Ordens de Serviço).

## [0.12.0] - 2026-08-15 — Ocultar KPIs, rodapé fixo com mais informações

### Adicionado
- **Ocultar valores dos KPIs** em Ordens de Serviço: botão com ícone de olho (aberto/riscado) acima dos cards, esconde os 3 números atrás de "••••" — preferência salva no navegador (fica lembrada entre sessões, útil com a tela visível no balcão do laboratório).
- **Rodapé da Sidebar fixo** (não rola mais junto com o conteúdo da página) e com mais informações: "Atualização nº" + data da última atualização, e um aviso de que o NexLab é desenvolvido pela Lotus Negócios LTDA (CNPJ + link do site).

## [0.11.2] - 2026-08-13 — Ajusta layout dos KPIs de OS

### Alterado
- Cards de KPI em Ordens de Serviço voltam a ocupar a largura toda em 3 colunas iguais (a v0.11.1 tinha deixado "Total a Receber" separado/estreito à direita) — mantém a ordem Em Produção → Entregue → Total a Receber.

## [0.11.1] - 2026-08-13 — Reorganiza layout dos KPIs de OS

### Alterado
- Cards de KPI em Ordens de Serviço: "Em Produção" e "Entregue" ficam lado a lado à esquerda, "Total a Receber" vai para o extremo direito (antes eram 3 colunas iguais).

## [0.11.0] - 2026-08-13 — KPIs em Ordens de Serviço, Cliente novo herda preços da GRS Lab

### Adicionado
- **3 cards de KPI** no topo de Ordens de Serviço: **Em Produção** (contagem), **Total a Receber** (soma do valor das OS com status financeiro pendente) e **Entregue** (contagem) — todos respeitam o filtro de período (mês) já existente na tela.
- **Cliente novo nasce com a tabela de preços da GRS Lab**: ao cadastrar uma Entidade tipo Cliente, o `preco_padrao` de cada serviço ativo do catálogo é copiado automaticamente pra tabela de preços dele (editável depois, linha a linha). Parceiro continua nascendo sem tabela de preços (preenchimento manual, sem "comissão padrão" pra copiar). Implementado via trigger no banco (`0009_copia_precos_cliente.sql`) — precisa rodar a migration pra ativar.

## [0.10.1] - 2026-08-13 — Ajustes no canhoto: sem status, marca d'água da logo

### Alterado
- Canhoto de OS não mostra mais o **status** da OS — não faz sentido num papel impresso pra cortar e guardar.
- Canhoto agora mostra a **logo do negócio como marca d'água** (centralizada, opacidade baixa, atrás do conteúdo) quando ela está cadastrada e com "Mostrar no cabeçalho" ligado em Configurações do negócio.

## [0.10.0] - 2026-08-13 — Hub de Relatórios, vias de canhoto, CSV, exclusão de despesas

### Adicionado
- **Relatórios virou um hub de ferramentas**: `/relatorios` agora mostra cartões clicáveis (hoje só "Imprimir canhotos"); a tela de seleção de OS mudou para `/relatorios/canhotos`. Facilita adicionar novas ferramentas depois sem redesenhar a tela.
- **Vias por OS na impressão de canhotos**: campo numérico por linha (padrão = soma das quantidades dos serviços da OS) controlando quantas cópias do canhoto daquela OS entram no PDF — mostra "Via X de Y" no canhoto quando é mais de uma.
- **Canhotos com mais informações**: cada um agora traz os serviços com valor individual (cor/arco entre parênteses, comissão se for Parceiro), Total com desconto, Observações e as datas de Recebimento/Entrega — antes só tinha um resumo dos nomes dos serviços.
- **Baixar CSV**: novo botão no Catálogo de Serviços e no pop-up Tabela de Preços (módulo Clientes e Parceiros), exportando a lista/tabela filtrada como está na tela.
- **Busca no pop-up Tabela de Preços**: campo de busca por nome de serviço, útil pra catálogos grandes.
- **Excluir despesa**: ação nova em Despesas (ícone de lixeira, só `admin`), com confirmação — exclusão definitiva, sem soft-delete (diferente de Contas a Receber).

### Corrigido
- **Canhotos podiam "vazar" pra uma página solta** quando uma OS tinha muitos serviços ou uma observação longa (o conteúdo ultrapassava a célula da grade e o react-pdf duplicava parte do canhoto numa página à parte, quebrando a marcação de recorte). Corrigido travando altura/overflow de cada célula e usando `wrap={false}` nas linhas da grade, garantindo que uma OS nunca fica cortada entre páginas mesmo em casos extremos.
- **Formulário de OS**: colunas invertidas — dados gerais agora à esquerda, serviços à direita (desktop), mantendo dados gerais primeiro também no empilhamento mobile.

## [0.9.0] - 2026-08-13 — Impressão de canhotos de OS

### Adicionado
- **Relatórios → Impressão de canhotos**: tela nova (antes "Em construção") com a lista de OS (busca, filtro por status e por mês) e seleção por checkbox; botão "Imprimir canhotos" gera e baixa um PDF único com um canhoto por OS selecionada, numa grade fixa de 2×4 por página A4 com borda tracejada (marcação de recorte) — a grade é sempre fixa e cada canhoto ocupa uma célula inteira, então uma OS nunca fica cortada entre duas colunas/linhas nem entre duas páginas. Cada canhoto traz nº da OS, cliente/parceiro, cliente final/paciente, resumo dos serviços, status e data de entrega.

## [0.8.0] - 2026-08-10 — Preço do parceiro, formulário de OS em 2 colunas, Configurações do negócio

### Adicionado
- **Preço do Parceiro** na Tabela de Preços (`tabela_precos.preco_parceiro`, migration `0006`): novo campo por serviço, só pra Parceiro — o que ele mesmo cobra na tabela dele. É só referência pra conferir a Comissão (o pagamento da comissão é calculado em cima da tabela do parceiro, não da GRS Lab); não entra em nenhum cálculo. O botão R$/% da Comissão agora converte a partir desse valor quando preenchido.
- **Nome do paciente** separado de **Cliente final** no formulário de OS (`ordens_servico.nome_paciente`, migration `0007`) — antes era um campo só. Refletido em toda exibição (Lista, Kanban, PDF da OS, Relatório de Fechamento, busca de Contas a Receber).
- **Formulário de OS redesenhado**: dialog mais largo (`lg:max-w-5xl`), 2 colunas no desktop — serviços à esquerda, dados gerais à direita (empilha em 1 coluna no mobile) — com Desconto/Total/Observações num rodapé de largura total.
- **Configurações do negócio** (`EmpresaConfigDialog`, migration `0008`): tela pra editar nome, logo (upload pro bucket público `logos` do Storage), endereço, telefone e e-mail do GRS Lab, cada um (exceto nome) com um toggle "Mostrar no cabeçalho dos documentos" — já aplicado no PDF da OS e no Relatório de Fechamento. Atalho novo no Topbar, ao lado do menu do usuário.

## [0.7.5] - 2026-08-10 — Corrige tela em branco após login (cache do GitHub Pages)

### Corrigido
- **Tela em branco após o login**, mais frequente no celular mas também no PC: o GitHub Pages guarda `index.html` em cache por 10 minutos (`Cache-Control: max-age=600`, sem forma de configurar). Cada deploy gera nomes novos de arquivo `.js`/`.css` — quem abria o app com um `index.html` em cache tentava carregar um arquivo que já não existia mais, e o carregamento falhava silenciosamente (nenhum erro visível, só tela em branco). Ver `docs/architecture.md` § "Cache do index.html no GitHub Pages" pra detalhe técnico.
- Mitigado com um script inline em `index.html` que detecta essa falha de carregamento e recarrega a página automaticamente com uma URL nova (nunca em cache) — no máximo uma vez por sessão de aba, pra não entrar em loop.

## [0.7.4] - 2026-08-10 — Pagamento em massa + popup financeiro na OS

### Adicionado
- **Marcar como pago em massa** em Contas a Receber: checkbox por linha (+ "selecionar todas as abertas"), barra de ação com o total selecionado, e um modal (`MarcarVariasPagoDialog`) que aplica a mesma data/forma de pagamento a todas de uma vez — pensado pra Cliente/Parceiro que paga tudo de um período junto.
- **Filtro dedicado por Cliente/Parceiro** (combobox) em Contas a Receber, ao lado do filtro de mês — essencial pro fluxo acima.
- **Popup "Informações financeiras"** no formulário de OS (`InfoFinanceiraDialog`): Status financeiro, Forma de pagamento e Data de pagamento saem do corpo principal do formulário e viram um botão secundário com badge de status, que abre um popup à parte — menos poluição visual na maioria das OS (que ficam Pendente).
- OS ganhou sua própria **Data de pagamento** (`ordens_servico.data_pagamento`, migration `0005`), preenchida no popup financeiro.

### Corrigido
- `supabase/migrations/0005_financeiro_ajustes.sql`: a trigger que cria a conta a receber gravava `status = 'pago'` mas nunca preenchia `data_pagamento` quando a OS já nascia entregue + paga — o Fechamento Financeiro soma "recebido no mês" por essa data, então essas contas nunca eram contadas. Corrigido (a trigger agora usa a `data_pagamento` da própria OS) e as linhas já afetadas foram corrigidas retroativamente na mesma migration.

### Alterado
- Base de Clientes/Parceiros e Ordens de Serviço zerada a pedido do usuário, mantendo só o parceiro Laboratório Spartan (com as 73 comissões já cadastradas) — Catálogo de Serviços, Despesas e Fechamentos não foram afetados.

## [0.7.3] - 2026-08-10 — Catálogo expandido + comissões completas do Spartan

### Adicionado
- Catálogo de serviços (`supabase/seed.sql` e banco) expandido de 43 para 98 serviços ativos, a partir da lista de comissões 2026 do parceiro Laboratório Spartan: famílias "SN1,2,3", "Contenção Fixa 3x3" e "Ativador Klammt" — genéricas demais pra ter uma comissão só — foram desmembradas em variantes específicas (SN1/SN2/SN3/SN4/SN7/SN11, 5 variantes de Contenção 3x3, Klammt CL I/II/III), e ~40 aparelhos que o Spartan cobra e não existiam no catálogo foram adicionados (APM, Frankel I/II/III, Sanders, Ativador de Rossi, várias contenções removíveis, etc.). As 3 entradas genéricas antigas foram desativadas (não apagadas — preserva o histórico de OS que já usam elas).
- Comissão do parceiro **Laboratório Spartan** preenchida para todos os 73 itens da lista fornecida (15 usando serviços já existentes, 58 usando as novas entradas do catálogo).

### Observação
- Os novos serviços entraram com `preco_padrao = R$ 0,00` — a lista usada como fonte é só a comissão do Spartan (parceiro), não o preço de venda direta da GRS Lab (Cliente) pra esses itens. Precisa ser revisado no Catálogo de Serviços quando esse preço for definido.

## [0.7.2] - 2026-08-10 — Comissão de Parceiro por %

### Adicionado
- Na Tabela de Preços, quando a entidade é Parceiro, cada linha ganhou um botão **R$ / %** para alternar a entrada: em "%", o campo aceita um percentual do preço padrão do serviço (mostra o valor em R$ calculado embaixo); o que é salvo em `tabela_precos.preco` continua sendo sempre o valor final em R$ — é só uma conveniência de digitação, não muda a regra de "valor fixo negociado por entidade × serviço" (ver `docs/business-rules.md`).
- Parceiro **Laboratório Spartan** cadastrado, com comissões preenchidas para os serviços do catálogo que batem 1-para-1 com a lista de comissões 2026 fornecida.

## [0.7.1] - 2026-08-10 — Corrige erro ao entregar OS

### Corrigido
- `supabase/migrations/0004_fix_trigger_conta_receber.sql`: a trigger que cria a linha de Contas a Receber (`trg_fn_criar_conta_receber`, adicionada na `0003`) falhava com `column "status" is of type status_conta_receber but expression is of type text` sempre que uma OS era movida para "Entregue" — o `CASE` que decide o status inicial (`aberto`/`pago`) devolvia texto puro, e o Postgres não faz esse cast automático dentro de um `CASE` usado num `INSERT`. Corrigido com um cast explícito (`::status_conta_receber`).

## [0.7.0] - 2026-08-10 — Gestão financeira: Contas a Receber, Despesas, Fechamento, extrato por entidade

### Adicionado
- **Contas a Receber real por OS** (`contas_receber`, migration `0003_financeiro.sql`): toda OS marcada como "Entregue" gera automaticamente uma linha a receber (trigger no banco, `security definer`). Nova tela `ContasReceberPage` (`/financeiro`): marcar como pago/pendente, e "excluir" uma linha — sempre soft-delete, exige justificativa, restrito a admin, a linha some da lista padrão mas continua no banco como `cancelado` e só reaparece se o usuário marcar "Mostrar cancelados".
- **Status financeiro na Ordem de Serviço**: novo campo **Status** editável direto no formulário (antes só mudava pelo Kanban), mais **Status financeiro** (Pendente/Pago) e **Forma de pagamento**. Badge de status financeiro na Lista e no Kanban.
- **Extrato de OS por Cliente/Parceiro** (`EntidadeExtratoPage`, `/clientes-parceiros/:id`): resumo das OS de uma entidade num período, com total e botão para baixar um **Relatório de Fechamento em PDF** (sempre download real) — pronto para enviar ao próprio Cliente/Parceiro. Clicar numa linha em Clientes e Parceiros agora abre esse extrato em vez do cadastro direto; "Editar cadastro" e "Tabela de preços" viram botões dentro da tela (a lista também ganhou um ícone de edição rápida).
- **Despesas** (`despesas`, `DespesasPage`, `/despesas`): cadastro simples — categoria (livre), descrição, valor, data, observações. Novo item na Sidebar.
- **Fechamento Financeiro** (`fechamentos_financeiros`, `FechamentoFinanceiroPage`, `/fechamento`): resultado do laboratório por mês (recebido − despesas), calculado ao vivo até ser fechado; botão "Fechar o mês" (só admin) trava um snapshot. Novo item na Sidebar.
- `useProfile` passa a ser usado também nas novas telas financeiras para restringir ações sensíveis (cancelar conta a receber, fechar o mês) a `admin`.

### Alterado
- `supabase/migrations/0003_financeiro.sql`: novas tabelas `contas_receber`, `despesas`, `fechamentos_financeiros`; novos enums `status_pagamento_os`, `status_conta_receber`, `status_fechamento_periodo`; `ordens_servico` ganha `status_pagamento`/`forma_pagamento`; remove a view `vw_contas_receber` (obsoleta — `contas_receber` agora é tabela real).

## [0.6.0] - 2026-08-10 — Clientes/Parceiros + Catálogo de Serviços

### Adicionado
- Módulo **Clientes e Parceiros** (`EntidadesPage`): lista com busca, filtro por tipo (Todos/Clientes/Parceiros) e checkbox "Mostrar inativos"; cadastro em modal único (`EntidadeFormDialog`) com tipo, nome, documento, telefone, e-mail, endereço e observações.
- **Tabela de Preços por entidade** (`TabelaPrecosDialog`), acessada pelo ícone de carteira em cada linha da lista: um campo por serviço do catálogo — "Preço" para Cliente, "Comissão" para Parceiro. Em branco, a OS volta a usar o preço padrão do catálogo automaticamente. Escrita restrita a `admin`; operador visualiza os valores com os campos desabilitados.
- Módulo **Catálogo de Serviços** (`ServicosPage`): lista com busca e chips de categoria (derivados dos dados); cadastro em modal único (`ServicoFormDialog`) com nome, categoria, preço padrão e tempo médio de conclusão.
- `useProfile`: hook que expõe `role`/`nome` do usuário logado (tabela `profiles`), usado para liberar ações de admin na interface.
- `useEntidades`/`useServicos`: ganharam parâmetro para incluir registros inativos (usado só nas telas de cadastro; os comboboxes de OS continuam mostrando só ativos).

### Alterado
- **"Excluir" virou "desativar"** em Clientes/Parceiros e Catálogo de Serviços — um checkbox "Ativo" no formulário de edição, em vez de uma ação destrutiva. Preserva o histórico de OS já vinculado a um cadastro desativado.
- Rotas `/clientes-parceiros` e `/servicos` deixam de mostrar "Em construção" e passam a carregar os módulos reais.

## [0.5.0] - 2026-08-09 — Ordens de Serviço multi-item + correções de UX

### Alterado
- **Renomeado "Demanda" → "Ordem de Serviço (OS)"** em todo o sistema: banco (`demandas`→`ordens_servico`, `status_demanda`→`status_os`), pastas (`src/features/demandas`→`src/features/ordens-servico`), componentes, hooks, textos e documentação.
- **Uma OS agora pode ter vários serviços**: nova tabela `ordem_servico_itens` (cor, arco Superior/Inferior, quantidade, valor/comissão por item). O catálogo de serviços continua só com o "serviço pai" — cor e arco são escolhidos por item dentro da OS, não no catálogo.
- `OrdemServicoFormDialog` reescrito: lista dinâmica de itens (`useFieldArray`), total calculado em tempo real, campo **Número da OS** visível/editável (sugestão automática), **Data de Recebimento** exposta ao lado da **Data de entrega (prevista)** — esta última sugerida a partir do novo `servicos.tempo_medio_dias`.
- **Lista voltou a ser a visão padrão** do módulo (Kanban continua disponível pelo toggle).
- Catálogo de serviços (`supabase/seed.sql`) substituído pela **tabela de preços real da GRS Lab** (fornecida pelo cliente), com prazo padrão de 7 dias úteis.
- Bundle: `@react-pdf/renderer` isolada em chunk separado via `import()` dinâmico — só carrega quando alguém baixa um PDF, não pesa no login.

### Adicionado
- **Download do PDF da Ordem de Serviço** (`OrdemServicoPdf.tsx`) — disponível quando o status é Entregue, no Kanban (ícone no card) e na Lista (ação da linha). Sempre baixa o arquivo (`OS-<número>.pdf`), nunca só abre para visualizar.
- `supabase/migrations/0002_ordens_servico.sql`: substitui `demandas` por `ordens_servico` + `ordem_servico_itens`, adiciona `tempo_medio_dias` em `servicos`, recalcula `vw_contas_receber`/`vw_relatorio_fechamento_itens` por item.
- Ajustes de responsividade mobile no formulário de OS (grids e itens de serviço empilham em telas pequenas).

## [0.4.0] - 2026-08-09 — Módulo Demandas (Kanban + Lista) como tela inicial

### Adicionado
- Módulo completo de Demandas: criação/edição em modal único (`DemandaFormDialog`), com combobox pesquisável de Cliente/Parceiro e Serviço que auto-preenche preço/comissão a partir de `tabela_precos` (com aviso quando cai no preço padrão do catálogo ou quando falta comissão cadastrada para um parceiro).
- Visão **Kanban** com drag-and-drop (`@dnd-kit`) entre as colunas Recebido/Em Produção/Pronto para Entrega/Entregue, atualização otimista de status, badge de prazo (verde/amarelo/vermelho) e confirmação de data ao mover para "Entregue" (`EntregaConfirmDialog`).
- Visão **Lista** com busca (nº OS, cliente final, entidade, serviço), filtro por status (chips) e por mês, mesma barra de filtros compartilhada com o Kanban.
- Novos componentes de UI: `dialog.tsx`, `popover.tsx`, `command.tsx`, `textarea.tsx`, e `Combobox` reutilizável (`src/components/shared/Combobox.tsx`).
- `src/types/domain.ts`: tipos TypeScript de domínio espelhando o schema do banco.
- Dados de exemplo inseridos no banco (6 entidades, preços/comissões, 19 demandas) para testar o módulo.

### Alterado
- **Demandas é agora a tela inicial (`/`)** do sistema, substituindo o Dashboard placeholder (que fica reservado para a Fase 4, com indicadores reais). Item "Início" removido da navegação — "Demandas" passa a ser o primeiro item, apontando para `/`.

## [0.3.0] - 2026-08-09 — Volta para login e-mail + senha

### Alterado
- Revertido o login por código de e-mail (v0.2.0) de volta para **e-mail + senha**. Motivo: em 03/06/2026 o Supabase passou a bloquear a customização do template de e-mail em projetos novos do plano Free que usam o SMTP padrão deles — sem isso, não dá pra trocar o link clicável pelo código de 6 dígitos, e configurar SMTP próprio exigiria um domínio verificado (fora do escopo 100% gratuito do projeto). `AuthProvider`, `LoginPage` e `ForgotPasswordPage` voltaram ao formato de e-mail+senha da v0.1.1. Decisão documentada em `CLAUDE.md`.

## [0.2.0] - 2026-08-09 — Login por código de e-mail (sem senha)

### Alterado
- Autenticação trocada de e-mail+senha para **e-mail + código de 6 dígitos (OTP)**, sem senha — mais simples para o usuário leigo (sem senha para lembrar, sem fluxo de "esqueci a senha"). `AuthProvider` agora expõe `requestLoginCode`/`verifyLoginCode` em vez de `signInWithPassword`/`requestPasswordReset`.
- `LoginPage` reescrita em 2 passos: informar e-mail → digitar código recebido, com cooldown de 30s para reenvio (protege o limite de envio de e-mail do plano Free).
- Removida a rota `/esqueci-senha` e `ForgotPasswordPage` (não fazem mais sentido sem senha).

### Adicionado
- `SETUP.md`: passo a passo para customizar o template de e-mail "Magic Link" do Supabase (exibir `{{ .Token }}`) e aviso sobre o limite de 2-4 e-mails/hora do plano Free, com recomendação de SMTP próprio (Resend, grátis) antes do uso diário por toda a equipe.
- `.gitignore`: bloqueia scripts temporários (`.tmp-*`) que possam conter chaves sensíveis.

## [0.1.1] - 2026-08-09 — Correção da migration inicial

### Corrigido
- `supabase/migrations/0001_init.sql`: coluna gerada `demandas.mes_referencia` falhava ao rodar no Supabase com o erro `42P17: generation expression is not immutable`. O Postgres resolvia `date_trunc('month', coalesce(data_entrega, data_entrada))` para a variante `timestamptz` (STABLE) em vez da variante `timestamp` (IMMUTABLE). Corrigido com um cast explícito para `timestamp` antes do `date_trunc`. Documentado em `docs/database-schema.md`.

## [0.1.0] - 2026-08-09 — Fundação do projeto

### Adicionado
- Scaffold do projeto (Vite + React + TypeScript + Tailwind CSS v4).
- Identidade visual do NexLab definida e aplicada (`docs/design-system.md`, tokens em `src/index.css`).
- Componentes base de UI no padrão shadcn/ui sobre Radix UI (Button, Input, Label, Card, Badge, Avatar, DropdownMenu, Logo).
- Schema completo do banco de dados no Supabase/Postgres (`supabase/migrations/0001_init.sql`): entidades (Clientes/Parceiros), catálogo de serviços, tabela de preços por entidade × serviço, demandas, fechamentos, notas de serviço, RLS.
- Seed do catálogo de serviços com base nos relatórios reais de exemplo (`supabase/seed.sql`).
- Autenticação com e-mail e senha via Supabase Auth, sessão persistente, fluxo de "esqueci minha senha", rota protegida.
- Layout base do app (Sidebar, navegação mobile simplificada, menu do usuário).
- Dashboard inicial (indicadores placeholder, chegam com os módulos das próximas fases).
- Documentação completa do projeto (`CLAUDE.md`, `docs/architecture.md`, `docs/database-schema.md`, `docs/business-rules.md`, `docs/ux-flows.md`, `docs/roadmap.md`).
- CI/CD: deploy automático no GitHub Pages a cada push em `main` (`.github/workflows/deploy.yml`).
- `SETUP.md` com o passo a passo manual (contas Supabase/GitHub, secrets, Pages).

### Decisões de projeto
- Hospedagem: GitHub Pages. Backend/dados: Supabase (plano Free) — 100% gratuito, sem exceções.
- Autenticação: e-mail + senha, sem cadastro público.
- Preço/comissão: tabela específica por entidade (Cliente/Parceiro) × serviço, sem % genérica automática.
