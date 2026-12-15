import assert from 'node:assert/strict'
import { Client, StreamableHTTPClientTransport } from 'npm:@modelcontextprotocol/client@2.5.0'
import { criarEndpoint } from '../../supabase/functions/nexlab-mcp/handler.ts'

Deno.test('MCP autentica, publica as ferramentas e valida os argumentos via HTTP', async () => {
  const escrita = 'nxl_' + 'a'.repeat(64)
  const leitura = 'nxl_' + 'b'.repeat(64)
  const acoes: { acao: string; dados: Record<string, unknown> }[] = []
  const handler = criarEndpoint(async (chave, acao, dados = {}) => {
    if (chave !== escrita && chave !== leitura) return null
    if (acao === 'autorizar') return { escrita: chave === escrita }
    acoes.push({ acao, dados })
    return { id: 'registro-ficticio' }
  }, new Set(['https://cliente.example.test']))
  const server = Deno.serve({ hostname: '127.0.0.1', port: 0, onListen: () => {} }, handler)
  const url = new URL(`http://127.0.0.1:${server.addr.port}/mcp`)
  const client = new Client({ name: 'teste', version: '1.0.0' })
  const leitor = new Client({ name: 'teste-somente-leitura', version: '1.0.0' })
  const transporte = (token: string) =>
    new StreamableHTTPClientTransport(url, { requestInit: { headers: { Authorization: `Bearer ${token}` } } })

  try {
    const falha = await fetch(url)
    assert.equal(falha.status, 401)
    assert.match(falha.headers.get('WWW-Authenticate') ?? '', /Bearer/)
    await falha.body?.cancel()
    const origem = await fetch(url, { headers: { Origin: 'https://outra.example.test' } })
    assert.equal(origem.status, 403)
    await origem.body?.cancel()
    const preflight = await fetch(url, { method: 'OPTIONS', headers: { Origin: 'https://cliente.example.test' } })
    assert.equal(preflight.status, 204)
    assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://cliente.example.test')

    await client.connect(transporte(escrita))
    const lista = await client.listTools()
    assert.deepEqual(lista.tools.map((item) => item.name).sort(), [
      'nexlab_cadastrar_os', 'nexlab_cadastrar_servico', 'nexlab_visualizar_os', 'nexlab_visualizar_servicos',
    ])
    const pedido = {
      pedido_id: 'ca000000-0000-4000-8000-000000000001',
      confirmar: true,
      entidade_nome: 'Clínica Exemplo',
      nome_paciente: 'Paciente fictício',
      data_recebimento: '2026-12-14',
      itens: [{ servico_nome: 'Coroa de teste', quantidade: 2, cor: 'A2' }],
    }
    const invalida = await client.callTool({ name: 'nexlab_cadastrar_os', arguments: { ...pedido, confirmar: false } })
    assert.equal(invalida.isError, true)
    assert.equal(acoes.length, 0)
    const resposta = await client.callTool({ name: 'nexlab_cadastrar_os', arguments: pedido })
    assert.deepEqual(resposta.structuredContent, { id: 'registro-ficticio' })
    assert.deepEqual(acoes[0], { acao: 'cadastrar_os', dados: pedido })

    await leitor.connect(transporte(leitura))
    const listaLeitor = await leitor.listTools()
    assert.deepEqual(listaLeitor.tools.map((item) => item.name).sort(), ['nexlab_visualizar_os', 'nexlab_visualizar_servicos'])
  } finally {
    await Promise.all([client.close(), leitor.close()])
    await server.shutdown()
  }
})
