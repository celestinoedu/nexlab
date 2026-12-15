import { createClient } from 'npm:@supabase/supabase-js@2.112.2'
import { criarEndpoint } from './handler.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL')
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const habilitado = Deno.env.get('NEXLAB_MCP_ENABLED') === 'true'
const origens = new Set((Deno.env.get('NEXLAB_MCP_ORIGINS') ?? '').split(',').map((origin) => origin.trim()).filter(Boolean))
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
}) : null

const executar = criarEndpoint(async (chave, acao, dados = {}) => {
  if (!supabase) throw new Error('A integração está indisponível.')
  const { data, error } = await supabase.rpc('nexlab_mcp_executar', { p_chave: chave, p_acao: acao, p_dados: dados })
  if (error?.code === 'P0001') throw new Error(error.message)
  if (error?.code === '23505') throw new Error('Já existe um registro com esses dados.')
  if (error) throw new Error('O NexLab não conseguiu concluir a operação. Confira os dados e tente novamente.')
  return data
}, origens)

Deno.serve((request) => habilitado && supabase
  ? executar(request)
  : new Response('Integração NexLab desativada.', { status: 503 }))
