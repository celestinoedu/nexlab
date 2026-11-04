import { format, parseISO } from 'date-fns'
import {
  valorEfetivoItem,
  valorFaturavelOrdem,
  type OrdemServicoComRelacoes,
} from '@/types/domain'

/** Itens que devem aparecer no extrato conforme o filtro de serviço. */
export function itensDoRelatorio(ordem: OrdemServicoComRelacoes, servicoId: string | null) {
  if (!servicoId) return ordem.itens
  return ordem.itens.filter((item) => item.servico.id === servicoId)
}

/**
 * Data de entrega exibida no extrato: a entrega real; se a OS ainda não foi
 * entregue, a data prevista marcada como "(prev.)"; sem nenhuma, "—".
 * No PDF, use `separador = '\n'`: a coluna é estreita e o react-pdf hifenizaria "(prev.)".
 */
export function dataEntregaDoRelatorio(ordem: OrdemServicoComRelacoes, separador = ' ') {
  if (ordem.data_entrega) return format(parseISO(ordem.data_entrega), 'dd/MM/yyyy')
  if (ordem.data_prevista) return `${format(parseISO(ordem.data_prevista), 'dd/MM/yyyy')}${separador}(prev.)`
  return '—'
}

/**
 * Sem filtro, mantém o total normal da OS (inclusive desconto). Com um
 * serviço selecionado, soma exclusivamente os itens daquele serviço e suas
 * quantidades; o desconto geral da OS não é atribuído a um item específico.
 */
export function valorOrdemNoRelatorio(ordem: OrdemServicoComRelacoes, servicoId: string | null) {
  if (ordem.status === 'cancelado') return 0
  if (!servicoId) return valorFaturavelOrdem(ordem)
  return itensDoRelatorio(ordem, servicoId).reduce(
    (total, item) => total + valorEfetivoItem(item, ordem.entidade.tipo),
    0,
  )
}
