import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@2.5.0'
import * as z from 'npm:zod@4.4.3'

type Acao = 'autorizar' | 'cadastrar_os' | 'visualizar_os' | 'cadastrar_servico' | 'visualizar_servicos'
type Resultado = Record<string, unknown> | null
type Executar = (chave: string, acao: Acao, dados?: Record<string, unknown>) => Promise<Resultado>

const texto = (max: number) => z.string().trim().min(1).max(max)
const opcional = (max: number) => texto(max).nullish()
const valor = z.number().min(0).max(99_999_999.99)
const data = z.iso.date()
const status = z.enum(['recebido', 'em_producao', 'pronto_entrega', 'entregue', 'cancelado'])
const tipoEntidade = z.enum(['cliente', 'parceiro'])
const paginacao = {
  limite: z.number().int().min(1).max(50).optional(),
  offset: z.number().int().min(0).max(10_000).optional(),
}
const confirmacao = {
  pedido_id: z.uuid().describe('Identificador UUID único. Reuse o mesmo UUID e os mesmos dados se precisar repetir uma tentativa.'),
  confirmar: z.literal(true).describe('Use após mostrar os dados e obter a confirmação da pessoa.'),
}
const itemOS = z.strictObject({
  servico_id: z.uuid().optional(),
  servico_nome: texto(200).optional().describe('Nome exato no catálogo. Use o identificador se houver ambiguidade.'),
  cor: opcional(100),
  arco: z.enum(['superior', 'inferior']).nullish(),
  quantidade: z.number().int().min(1).max(10_000),
  valor_unitario: valor.optional().describe('Ao omitir, use o preço negociado ou o preço do catálogo.'),
  valor_comissao: valor.nullish().describe('Para parceiro. Ao omitir, use a comissão negociada ou o preço do catálogo.'),
}).refine((item) => Boolean(item.servico_id) !== Boolean(item.servico_nome), {
  message: 'Informe o identificador ou o nome do serviço.',
  path: ['servico_id'],
})

const cadastroOS = z.strictObject({
  ...confirmacao,
  entidade_id: z.uuid().optional(),
  entidade_nome: texto(200).optional().describe('Nome exato da clínica, cliente ou parceiro já cadastrado.'),
  tipo_entidade: tipoEntidade.optional(),
  numero_os_cliente: opcional(100),
  cliente_final: opcional(200),
  nome_paciente: opcional(200),
  status: status.optional(),
  data_recebimento: data,
  data_prevista: data.nullish(),
  data_entrega: data.nullish(),
  desconto: valor.optional(),
  observacoes: opcional(4000),
  status_pagamento: z.enum(['pendente', 'pago']).optional(),
  forma_pagamento: opcional(100),
  data_pagamento: data.nullish(),
  itens: z.array(itemOS).min(1).max(50),
}).refine((os) => Boolean(os.entidade_id) !== Boolean(os.entidade_nome), {
  message: 'Informe o identificador ou o nome do cliente ou parceiro.',
  path: ['entidade_id'],
}).refine((os) => os.status !== 'entregue' || Boolean(os.data_entrega), {
  message: 'Informe a data da entrega.',
  path: ['data_entrega'],
})

const consultaOS = z.strictObject({
  ...paginacao,
  id: z.uuid().optional(),
  numero_os: z.number().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
  numero_os_cliente: texto(100).optional(),
  status: status.optional(),
  busca: texto(200).optional().describe('Nome da clínica, cliente ou parceiro. Busca por paciente só se autorizada.'),
  recebida_de: data.optional(),
  recebida_ate: data.optional(),
})
const cadastroServico = z.strictObject({
  ...confirmacao,
  nome: texto(200),
  categoria: opcional(150),
  preco_padrao: valor,
  tempo_medio_dias: z.number().int().min(0).max(3650).nullish(),
  ativo: z.boolean().optional(),
})
const consultaServicos = z.strictObject({
  ...paginacao,
  id: z.uuid().optional(),
  busca: texto(200).optional(),
  incluir_inativos: z.boolean().optional(),
})

export function criarEndpoint(executar: Executar, origensPermitidas: ReadonlySet<string>) {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get('Origin')
    if (origin && !origensPermitidas.has(origin)) {
      return new Response('Origem não autorizada.', { status: 403 })
    }
    function responder(response: Response) {
      const headers = new Headers(response.headers)
      headers.set('Cache-Control', 'no-store')
      if (origin) {
        headers.set('Access-Control-Allow-Origin', origin)
        headers.set('Access-Control-Expose-Headers', 'WWW-Authenticate, MCP-Protocol-Version, MCP-Session-Id')
        headers.append('Vary', 'Origin')
      }
      return new Response(response.body, { status: response.status, headers })
    }
    if (origin && request.method === 'OPTIONS') {
      return responder(new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id, Mcp-Method, Mcp-Name, Last-Event-ID',
        },
      }))
    }
    const chave = /^Bearer (nxl_[0-9a-f]{64})$/i.exec(request.headers.get('Authorization') ?? '')?.[1]
    const semPermissao = () => responder(new Response('Credencial do NexLab inválida ou expirada.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Bearer realm="NexLab"' },
    }))
    if (!chave) return semPermissao()

    let permissoes: Resultado
    try {
      permissoes = await executar(chave, 'autorizar')
    } catch {
      return responder(new Response('O NexLab está indisponível. Tente novamente.', { status: 503 }))
    }
    if (!permissoes) return semPermissao()

    const handler = createMcpHandler(() => {
      const server = new McpServer({ name: 'NexLab', version: '0.1.0' })
      const executarFerramenta = async (acao: Acao, args: Record<string, unknown>) => {
        try {
          const resultado = await executar(chave, acao, args)
          if (!resultado) throw new Error('A conexão com o NexLab foi revogada ou expirou.')
          return { structuredContent: resultado, content: [{ type: 'text' as const, text: JSON.stringify(resultado) }] }
        } catch (erro) {
          const mensagem = erro instanceof Error ? erro.message : 'O NexLab não conseguiu concluir a operação.'
          return { isError: true, content: [{ type: 'text' as const, text: mensagem }] }
        }
      }

      server.registerTool('nexlab_visualizar_os', {
        description: 'Lista ou consulta uma Ordem de Serviço do laboratório, com filtros, itens, datas e dados de pagamento.',
        inputSchema: consultaOS,
        annotations: { readOnlyHint: true, openWorldHint: false },
      }, (args) => executarFerramenta('visualizar_os', args))

      server.registerTool('nexlab_visualizar_servicos', {
        description: 'Consulta o catálogo de serviços deste laboratório por identificador ou nome, com preço e prazo.',
        inputSchema: consultaServicos,
        annotations: { readOnlyHint: true, openWorldHint: false },
      }, (args) => executarFerramenta('visualizar_servicos', args))

      if (permissoes.escrita) {
        server.registerTool('nexlab_cadastrar_os', {
          description: 'Cria uma Ordem de Serviço com um ou mais itens. Confirme os dados com a pessoa antes de gravar. Uma OS entregue gera conta a receber pelas regras do NexLab. Campos de identificação e observações dependem da autorização da conexão.',
          inputSchema: cadastroOS,
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        }, (args) => executarFerramenta('cadastrar_os', args))

        server.registerTool('nexlab_cadastrar_servico', {
          description: 'Cadastra um serviço no catálogo do laboratório. Confirme nome, preço e demais campos com a pessoa antes de gravar.',
          inputSchema: cadastroServico,
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        }, (args) => executarFerramenta('cadastrar_servico', args))
      }
      return server
    })

    return responder(await handler.fetch(request))
  }
}
