import * as React from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/AuthProvider'
import { isDemoAtivo } from '@/lib/demoMode'
import { useProfile, type Profile } from './useProfile'

/** Texto exibido no lugar de um valor escondido. */
export const VALOR_OCULTO = '••••'

/**
 * Chave legada do navegador, usada só quando o perfil ainda não carregou
 * (ou falhou): nunca mostrar valores por padrão quando a preferência é
 * desconhecida.
 */
const CHAVE_MOSTRAR_VALORES = 'nexlab-mostrar-kpis-os'

/**
 * Fonte única da verdade sobre mostrar/esconder valores financeiros
 * (KPIs da OS e card Financeiro do Dashboard, sempre juntos).
 *
 * A preferência é de cada usuário e fica no banco (`profiles.mostrar_valores`,
 * migration `0031`, padrão escondido). O botão de olho e o checkbox de
 * "Meu Perfil" usam o mesmo controle: o olho revela temporariamente e a
 * escolha do padrão persiste em qualquer aparelho.
 *
 * Na demonstração, a preferência vale só para a sessão (só o cache, sem
 * gravar no banco), como as outras mutações em modo demo.
 */
export function useMostrarValores() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const { data: profile } = useProfile()
  const [fallbackMostrar, setFallbackMostrar] = React.useState(
    () => localStorage.getItem(CHAVE_MOSTRAR_VALORES) === 'true',
  )

  // Preferência do banco quando carregada; senão, o fallback do navegador
  // (que também nasce escondido quando não há nada salvo).
  const mostrar = profile ? profile.mostrar_valores : fallbackMostrar

  const salvar = useMutation({
    mutationFn: async (proximo: boolean) => {
      // Atualização otimista: a tela reage na hora; se a gravação falhar,
      // a leitura seguinte restaura o valor do banco.
      queryClient.setQueryData<Profile>(['profile', user?.id], (old) =>
        old ? { ...old, mostrar_valores: proximo } : old,
      )
      if (isDemoAtivo(queryClient)) return
      if (!profile) {
        // Sem perfil carregado, guarda só no navegador.
        localStorage.setItem(CHAVE_MOSTRAR_VALORES, String(proximo))
        setFallbackMostrar(proximo)
        return
      }
      const { error } = await supabase.rpc('update_my_mostrar_valores', { p_mostrar: proximo })
      if (error) throw new Error('Não foi possível salvar agora. Tente novamente.')
    },
    onSettled: () => {
      if (!isDemoAtivo(queryClient) && profile) {
        void queryClient.invalidateQueries({ queryKey: ['profile', user?.id] })
      }
    },
  })

  async function definir(proximo: boolean) {
    await salvar.mutateAsync(proximo)
  }

  async function alternar() {
    await definir(!mostrar)
  }

  return { mostrar, definir, alternar, salvando: salvar.isPending }
}
