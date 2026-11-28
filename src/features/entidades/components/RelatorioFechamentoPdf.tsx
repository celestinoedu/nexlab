import { Document, Page, View, Text, Image, StyleSheet, pdf } from '@react-pdf/renderer'
import { baixarBlob } from '@/lib/download'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  referenciaOrdemExibicao,
  valorEfetivoItem,
  valorFaturavelOrdem,
  valorTotalFaturavelOrdens,
  type Entidade,
  type OrdemServicoComRelacoes,
} from '@/types/domain'
import type { EmpresaConfig } from '@/hooks/useEmpresaConfig'

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, color: '#1e293b', fontFamily: 'Helvetica' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  empresaBloco: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, objectFit: 'contain' },
  empresaNome: { fontSize: 16, fontWeight: 700, color: '#0a4f4d' },
  empresaLinha: { fontSize: 9, color: '#64748b' },
  tituloDireita: { fontSize: 14, fontWeight: 700, textAlign: 'right' },
  subtituloDireita: { fontSize: 9, color: '#64748b', textAlign: 'right' },
  card: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 6, padding: 10, marginBottom: 14 },
  infoLabel: { fontSize: 8, color: '#94a3b8', textTransform: 'uppercase' },
  infoValor: { fontSize: 10, fontWeight: 700 },
  table: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 6, overflow: 'hidden' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 6, paddingHorizontal: 8 },
  grupoOs: { borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  tableRow: { flexDirection: 'row', paddingVertical: 4, paddingHorizontal: 8 },
  subtotalRow: { flexDirection: 'row', paddingTop: 2, paddingBottom: 6, paddingHorizontal: 8 },
  th: { fontSize: 8, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', paddingRight: 6 },
  td: { fontSize: 9, paddingRight: 6 },
  tdSecundario: { fontSize: 8, color: '#64748b' },
  tdSubtotal: { fontSize: 9, fontWeight: 700 },
  colOs: { width: '9%' },
  colData: { width: '11%' },
  colCliente: { width: '21%' },
  colServico: { width: '27%' },
  colQtd: { width: '7%', textAlign: 'center' },
  colUnitario: { width: '12%', textAlign: 'right' },
  colValor: { width: '13%', textAlign: 'right' },
  colRotuloSubtotal: { width: '75%', textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10, gap: 8 },
  totalLabel: { fontSize: 10, color: '#64748b' },
  totalValor: { fontSize: 13, fontWeight: 700, color: '#0a4f4d' },
  rodape: { position: 'absolute', bottom: 24, left: 32, right: 32, fontSize: 8, color: '#94a3b8', textAlign: 'center' },
})

interface RelatorioFechamentoPdfDocumentProps {
  entidade: Entidade
  ordens: OrdemServicoComRelacoes[]
  periodoLabel: string
  empresa: EmpresaConfig | undefined
  titulo?: string
  totalLabel?: string
}

/** Quebra a linha entre palavras, sem hifenizar nomes de pacientes e serviços. */
const semHifen = (palavra: string) => [palavra]

function formatarData(data: string | null) {
  return data ? format(parseISO(data), 'dd/MM/yyyy') : '—'
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function RelatorioFechamentoPdfDocument({
  entidade,
  ordens,
  periodoLabel,
  empresa,
  titulo = 'Relatório de Fechamento',
  totalLabel = 'Total do período:',
}: RelatorioFechamentoPdfDocumentProps) {
  const total = valorTotalFaturavelOrdens(ordens)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.empresaBloco}>
            {empresa?.mostrar_logo && empresa.logo_url && (
              <Image style={styles.logo} src={empresa.logo_url} />
            )}
            <View>
              <Text style={styles.empresaNome}>{empresa?.nome_fantasia ?? 'NexLab'}</Text>
              {empresa?.mostrar_telefone && empresa.telefone && (
                <Text style={styles.empresaLinha}>{empresa.telefone}</Text>
              )}
              {empresa?.mostrar_email && empresa.email && (
                <Text style={styles.empresaLinha}>{empresa.email}</Text>
              )}
              {empresa?.mostrar_endereco && empresa.endereco && (
                <Text style={styles.empresaLinha}>{empresa.endereco}</Text>
              )}
            </View>
          </View>
          <View>
            <Text style={styles.tituloDireita}>{titulo}</Text>
            <Text style={styles.subtituloDireita}>{periodoLabel}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.infoLabel}>{entidade.tipo === 'parceiro' ? 'Parceiro' : 'Cliente'}</Text>
          <Text style={styles.infoValor}>{entidade.nome}</Text>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colOs]}>OS / Registro</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colData]}>Data</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colCliente]}>Cliente final / Paciente</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colServico]}>Serviço</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colQtd]}>Qtd</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colUnitario]}>{entidade.tipo === 'parceiro' ? 'Comissão un.' : 'Valor un.'}</Text>
            <Text hyphenationCallback={semHifen} style={[styles.th, styles.colValor]}>{entidade.tipo === 'parceiro' ? 'Comissão' : 'Valor'}</Text>
          </View>
          {ordens.map((ordem) => {
            const tipo = ordem.entidade.tipo
            const cancelada = ordem.status === 'cancelado'
            const mostrarSubtotal = ordem.itens.length > 1 || ordem.desconto > 0 || cancelada
            return (
              // Cada OS fica inteira na mesma página, com uma linha por serviço.
              <View key={ordem.id} style={styles.grupoOs} wrap={false}>
                {(ordem.itens.length > 0 ? ordem.itens : [null]).map((item, indice) => (
                  <View key={item?.id ?? 'sem-itens'} style={styles.tableRow}>
                    <Text style={[styles.td, styles.colOs]}>
                      {indice === 0 ? `#${referenciaOrdemExibicao(ordem).numero}` : ''}
                    </Text>
                    <Text style={[styles.td, styles.colData]}>
                      {indice === 0 ? formatarData(ordem.data_entrega ?? ordem.data_recebimento) : ''}
                    </Text>
                    <Text hyphenationCallback={semHifen} style={[styles.td, styles.colCliente]}>
                      {indice === 0 ? [ordem.cliente_final, ordem.nome_paciente].filter(Boolean).join(' — ') || '—' : ''}
                    </Text>
                    <Text hyphenationCallback={semHifen} style={[styles.td, styles.colServico]}>
                      {item ? item.servico.nome : 'Sem serviços'}
                    </Text>
                    <Text style={[styles.td, styles.colQtd]}>{item ? item.quantidade : ''}</Text>
                    <Text style={[styles.td, styles.colUnitario]}>
                      {item ? formatarMoeda(valorEfetivoItem(item, tipo) / (item.quantidade || 1)) : ''}
                    </Text>
                    <Text style={[styles.td, styles.colValor]}>{item ? formatarMoeda(valorEfetivoItem(item, tipo)) : ''}</Text>
                  </View>
                ))}
                {ordem.desconto > 0 && (
                  <View style={styles.tableRow}>
                    <Text style={[styles.tdSecundario, styles.colRotuloSubtotal]}>Desconto da OS</Text>
                    <Text style={[styles.tdSecundario, styles.colValor]}>− {formatarMoeda(ordem.desconto)}</Text>
                  </View>
                )}
                {mostrarSubtotal && (
                  <View style={styles.subtotalRow}>
                    <Text style={[styles.tdSecundario, styles.colRotuloSubtotal]}>
                      {cancelada ? 'OS cancelada — não entra no total' : 'Total da OS'}
                    </Text>
                    <Text style={[styles.tdSubtotal, styles.colValor]}>{formatarMoeda(valorFaturavelOrdem(ordem))}</Text>
                  </View>
                )}
              </View>
            )
          })}
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{totalLabel}</Text>
          <Text style={styles.totalValor}>{formatarMoeda(total)}</Text>
        </View>

        <Text style={styles.rodape}>
          Documento gerado pelo NexLab em {format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })} — sem
          valor fiscal.
        </Text>
      </Page>
    </Document>
  )
}

/** Gera o relatório de fechamento em memória e baixa como arquivo (sempre download, não abre em nova aba). */
export async function baixarRelatorioFechamento(
  entidade: Entidade,
  ordens: OrdemServicoComRelacoes[],
  periodoLabel: string,
  empresa: EmpresaConfig | undefined,
) {
  const blob = await pdf(
    <RelatorioFechamentoPdfDocument entidade={entidade} ordens={ordens} periodoLabel={periodoLabel} empresa={empresa} />,
  ).toBlob()
  baixarBlob(blob, `Fechamento-${entidade.nome.replace(/\s+/g, '-')}.pdf`)
}

/** Gera o relatório específico de um Cliente/Parceiro com as OS já filtradas pela tela. */
export async function baixarRelatorioEntidade(
  entidade: Entidade,
  ordens: OrdemServicoComRelacoes[],
  filtroLabel: string,
  empresa: EmpresaConfig | undefined,
  totalLabel?: string,
) {
  const blob = await pdf(
    <RelatorioFechamentoPdfDocument
      entidade={entidade}
      ordens={ordens}
      periodoLabel={filtroLabel}
      empresa={empresa}
      titulo={`Relatório de ${entidade.tipo === 'parceiro' ? 'Parceiro' : 'Cliente'}`}
      totalLabel={totalLabel}
    />,
  ).toBlob()
  const tipoArquivo = entidade.tipo === 'parceiro' ? 'Parceiro' : 'Cliente'
  baixarBlob(blob, `Relatorio-${tipoArquivo}-${entidade.nome.replace(/\s+/g, '-')}.pdf`)
}
