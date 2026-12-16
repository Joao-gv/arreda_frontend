<template>
  <div class="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto">
      
      <div class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-extrabold text-gray-900">Minhas Reservas</h2>
          <p class="mt-2 text-gray-600">Gerencie suas viagens pelo IFMG.</p>
        </div>
        
        <div class="flex bg-gray-200 p-1 rounded-xl w-full md:w-auto">
          <button 
            @click="abaAtiva = 'passageiro'"
            :class="['flex-1 md:flex-none px-6 py-2 rounded-lg font-bold transition text-sm', abaAtiva === 'passageiro' ? 'bg-white text-arreda-green shadow-sm' : 'text-gray-500 hover:text-gray-700']"
          >
            Sou Passageiro
          </button>
          <button 
            @click="abaAtiva = 'motorista'"
            :class="['flex-1 md:flex-none px-6 py-2 rounded-lg font-bold transition text-sm', abaAtiva === 'motorista' ? 'bg-white text-arreda-green shadow-sm' : 'text-gray-500 hover:text-gray-700']"
          >
            Sou Motorista
          </button>
        </div>
      </div>

      <div v-if="loading" class="text-center py-12 text-gray-500 font-bold">
        Carregando histórico...
      </div>

      <div v-else-if="abaAtiva === 'passageiro'" class="space-y-4">
        <div v-if="historico.comoPassageiro.length === 0" class="text-center py-12 bg-white rounded-3xl border border-gray-100 border-dashed">
          <h3 class="text-lg font-bold text-gray-700">Nenhuma viagem como passageiro</h3>
        </div>
        
        <div v-for="reserva in historico.comoPassageiro" :key="reserva.idCarona" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span :class="obterCorStatus(reserva.statusParticipacao)" class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {{ reserva.statusParticipacao }}
              </span>
              <span class="text-gray-500 text-sm flex items-center gap-1"><CalendarClock :size="14"/> {{ formatarData(reserva.dataHoraPartida) }}</span>
            </div>
            <h3 class="text-lg font-bold text-gray-800 flex items-center gap-2">
              <AvatarUsuario :nome="reserva.nomeMotorista || 'Motorista'" :foto-url="obterFotoUrl(reserva.idMotorista)" :size="36" />
              <Car :size="20" class="text-gray-400"/> Carona com {{ reserva.nomeMotorista }}
            </h3>
            <p class="text-gray-600 mt-1 flex items-center gap-2">
              {{ reserva.origem }} <ArrowRight :size="16" class="text-gray-400"/> {{ reserva.destino }}
            </p>
            <button
              v-if="reserva.statusParticipacao === 'CONFIRMADO'"
              type="button"
              @click="formulariosCancelamentoPassageiro[reserva.idCarona] = !formulariosCancelamentoPassageiro[reserva.idCarona]"
              class="mt-4 px-4 py-2 rounded-xl border border-red-200 text-red-700 font-bold text-sm hover:bg-red-50 transition"
            >Cancelar participação</button>
            <form v-if="formulariosCancelamentoPassageiro[reserva.idCarona]" class="mt-3 w-full max-w-xl space-y-2" @submit.prevent="cancelarParticipacaoPassageiro(reserva)">
              <label :for="`motivo-cancelamento-${reserva.idCarona}`" class="block text-sm font-semibold text-gray-700">Motivo do cancelamento</label>
              <textarea :id="`motivo-cancelamento-${reserva.idCarona}`" v-model="motivosCancelamentoPassageiro[reserva.idCarona]" required maxlength="1000" rows="3" class="w-full rounded-xl border border-gray-300 p-3 focus:border-arreda-green focus:outline-none focus:ring-1 focus:ring-arreda-green" placeholder="Conte ao motorista por que está cancelando"></textarea>
              <div class="flex gap-2">
                <button type="submit" :disabled="!motivosCancelamentoPassageiro[reserva.idCarona]?.trim() || carregandoCancelamentoPassageiro[reserva.idCarona]" class="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 disabled:opacity-50">
                  {{ carregandoCancelamentoPassageiro[reserva.idCarona] ? 'Cancelando...' : 'Confirmar cancelamento' }}
                </button>
                <button type="button" @click="formulariosCancelamentoPassageiro[reserva.idCarona] = false" class="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-bold text-sm hover:bg-gray-200">Voltar</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div v-else-if="abaAtiva === 'motorista'" class="space-y-4">
        <div v-if="historico.comoMotorista.length === 0" class="text-center py-12 bg-white rounded-3xl border border-gray-100 border-dashed">
          <Inbox :size="48" class="mx-auto text-gray-300 mb-4"/>
          <h3 class="text-lg font-bold text-gray-700">Nenhuma carona oferecida</h3>
          <p class="text-gray-500">Você ainda não ofereceu nenhuma carona no sistema.</p>
        </div>

        <div v-for="carona in historico.comoMotorista" :key="carona.idCarona" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="p-6 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-50">
            <div class="flex items-center gap-4">
              <AvatarUsuario :nome="user?.nome || 'Você'" :foto-url="user?.fotoUrl" :size="44" />
              <div>
                <div class="flex items-center gap-2 mb-2">
                  <span class="bg-arreda-light text-arreda-dark px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    Sua Viagem
                  </span>
                  <span class="text-gray-500 text-sm flex items-center gap-1"><CalendarClock :size="14"/> {{ formatarData(carona.dataHoraPartida) }}</span>
                </div>
                <h3 class="text-lg font-bold text-gray-800">Você ofereceu carona</h3>
                <p class="text-gray-600 mt-1 flex items-center gap-2">
                  {{ carona.origem }} <ArrowRight :size="16" class="text-gray-400"/> {{ carona.destino }}
                </p>
              </div>
            </div>
            <button 
              @click="toggleParticipacoes(carona.idCarona)" 
              class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition text-sm flex items-center gap-2"
            >
              <Users :size="16" /> {{ participacoesVisiveis[carona.idCarona] ? 'Ocultar Pedidos' : 'Ver Pedidos' }}
            </button>
            <button
              v-if="carona.statusCarona === 'ATIVA' || carona.statusCarona === 'LOTADA'"
              type="button"
              :disabled="cancelandoCarona[carona.idCarona]"
              @click="cancelarCarona(carona)"
              class="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-xl transition text-sm disabled:opacity-50"
            >{{ cancelandoCarona[carona.idCarona] ? 'Cancelando...' : 'Cancelar carona' }}</button>
          </div>

          <!-- Seção de Participações -->
          <div v-if="participacoesVisiveis[carona.idCarona]" class="bg-gray-50 p-6">
            <h4 class="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">Passageiros Solicitantes</h4>
            
            <div v-if="carregandoParticipacoes[carona.idCarona]" class="text-gray-500 text-sm font-bold">Carregando pedidos...</div>
            <div v-else-if="!participacoesData[carona.idCarona] || participacoesData[carona.idCarona].length === 0" class="text-gray-500 text-sm italic">
              Nenhuma solicitação para esta carona ainda.
            </div>
            
            <ul v-else class="space-y-3">
              <li v-for="participacao in participacoesData[carona.idCarona]" :key="participacao.idParticipacao" class="bg-white p-4 rounded-xl border border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <AvatarUsuario :nome="participacao.nomePassageiro || 'Passageiro'" :foto-url="obterFotoUrl(participacao.idPassageiro)" :size="40" />
                  <div>
                    <span class="block font-bold text-gray-800">{{ participacao.nomePassageiro }}</span>
                    <span :class="obterCorStatus(participacao.status)" class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mt-1 inline-block">
                      {{ participacao.status }}
                    </span>
                  </div>
                </div>
                
                <div class="flex items-center gap-2" v-if="participacao.status === 'PENDENTE'">
                  <button @click="responderParticipacao(carona.idCarona, participacao.idParticipacao, 'aceitar')" class="px-3 py-1.5 bg-arreda-green text-white font-bold rounded-lg text-xs hover:bg-arreda-dark transition flex items-center gap-1">
                    <CheckCircle :size="14" /> Aceitar
                  </button>
                  <button @click="responderParticipacao(carona.idCarona, participacao.idParticipacao, 'rejeitar')" class="px-3 py-1.5 bg-red-100 text-red-600 font-bold rounded-lg text-xs hover:bg-red-200 transition flex items-center gap-1">
                    <XCircle :size="14" /> Recusar
                  </button>
                </div>
                <div v-if="participacao.status === 'CONFIRMADO'" class="w-full md:w-auto">
                  <button type="button" @click="formulariosCancelamentoMotorista[participacao.idParticipacao] = !formulariosCancelamentoMotorista[participacao.idParticipacao]" class="px-3 py-1.5 bg-red-100 text-red-700 font-bold rounded-lg text-xs hover:bg-red-200 transition">Cancelar participação</button>
                  <form v-if="formulariosCancelamentoMotorista[participacao.idParticipacao]" class="mt-2 space-y-2" @submit.prevent="cancelarPassageiro(carona.idCarona, participacao)">
                    <label :for="`motivo-motorista-${participacao.idParticipacao}`" class="sr-only">Motivo para cancelar a participação</label>
                    <textarea :id="`motivo-motorista-${participacao.idParticipacao}`" v-model="motivosCancelamentoMotorista[participacao.idParticipacao]" required maxlength="1000" rows="2" class="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-arreda-green focus:outline-none focus:ring-1 focus:ring-arreda-green" placeholder="Motivo obrigatório"></textarea>
                    <button type="submit" :disabled="!motivosCancelamentoMotorista[participacao.idParticipacao]?.trim() || carregandoCancelamentoMotorista[participacao.idParticipacao]" class="px-3 py-1.5 bg-red-600 text-white font-bold rounded-lg text-xs hover:bg-red-700 disabled:opacity-50">{{ carregandoCancelamentoMotorista[participacao.idParticipacao] ? 'Cancelando...' : 'Confirmar' }}</button>
                  </form>
                </div>
              </li>
            </ul>
          </div>

        </div>
      </div>

    </div>
  </div>

  <Teleport to="body">
    <div
      v-if="confirmacaoCancelamento"
      class="fixed inset-0 z-[1100] flex items-center justify-center bg-gray-950/55 p-4"
      @click.self="fecharConfirmacaoCancelamento"
      @keydown.esc="fecharConfirmacaoCancelamento"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-confirmacao-cancelamento"
        class="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-7"
      >
        <div class="flex items-start gap-4">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <TriangleAlert :size="25" aria-hidden="true" />
          </span>
          <div>
            <h2 id="titulo-confirmacao-cancelamento" class="text-xl font-extrabold text-arreda-dark">
              {{ confirmacaoCancelamento.titulo }}
            </h2>
            <p class="mt-2 text-sm leading-6 text-gray-600">{{ confirmacaoCancelamento.mensagem }}</p>
          </div>
        </div>
        <div class="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            :disabled="processandoConfirmacaoCancelamento"
            class="rounded-xl border border-gray-200 px-5 py-3 font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            @click="fecharConfirmacaoCancelamento"
          >
            Voltar
          </button>
          <button
            type="button"
            :disabled="processandoConfirmacaoCancelamento"
            class="rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
            @click="confirmarCancelamento"
          >
            {{ processandoConfirmacaoCancelamento ? 'Cancelando...' : 'Confirmar cancelamento' }}
          </button>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useToast } from '../composables/useToast.js'
import { Car, ArrowRight, CalendarClock, CheckCircle, XCircle, Inbox, Users, TriangleAlert } from 'lucide-vue-next'
import { usuarioService } from '../services/usuarioService.js'
import { caronaService } from '../services/caronaService.js'
import AvatarUsuario from '../components/AvatarUsuario.vue'
import { useAuth } from '../composables/useAuth.js'

const { dispararToast } = useToast()
const { user } = useAuth()
const abaAtiva = ref('passageiro')
const loading = ref(false)

const historico = ref({
  comoPassageiro: [],
  comoMotorista: []
})

const participacoesVisiveis = reactive({})
const participacoesData = reactive({})
const carregandoParticipacoes = reactive({})
const formulariosCancelamentoPassageiro = reactive({})
const motivosCancelamentoPassageiro = reactive({})
const carregandoCancelamentoPassageiro = reactive({})
const formulariosCancelamentoMotorista = reactive({})
const motivosCancelamentoMotorista = reactive({})
const carregandoCancelamentoMotorista = reactive({})
const cancelandoCarona = reactive({})
const confirmacaoCancelamento = ref(null)
const processandoConfirmacaoCancelamento = ref(false)

const obterFotoUrl = (idUsuario) => {
  if (!idUsuario) return null
  if (idUsuario === user.value?.id) return user.value.fotoUrl
  return usuarioService.fotoUrlPorId(idUsuario)
}

const formatarData = (dataIso) => {
  if (!dataIso) return ''
  const date = new Date(dataIso)
  return date.toLocaleString()
}

const carregarHistorico = async () => {
  loading.value = true
  try {
    const data = await usuarioService.getHistoricoCaronas()
    historico.value = data
  } catch (error) {
    dispararToast(error.response?.data?.erro || error.response?.data || 'Erro ao carregar histórico', 'error')
    console.error(error)
  } finally {
    loading.value = false
  }
}

const cancelarParticipacaoPassageiro = async (reserva) => {
  const motivo = motivosCancelamentoPassageiro[reserva.idCarona]?.trim()
  if (!motivo) return
  solicitarConfirmacaoCancelamento(
    'Cancelar participação?',
    'O cancelamento da sua vaga será imediato. Deseja continuar?',
    () => efetivarCancelamentoParticipacaoPassageiro(reserva, motivo)
  )
}

const efetivarCancelamentoParticipacaoPassageiro = async (reserva, motivo) => {
  carregandoCancelamentoPassageiro[reserva.idCarona] = true
  try {
    await caronaService.cancelarParticipacaoPassageiro(reserva.idCarona, motivo)
    reserva.statusParticipacao = 'CANCELADO'
    formulariosCancelamentoPassageiro[reserva.idCarona] = false
    dispararToast('Participação cancelada. O motorista recebeu o motivo por e-mail.', 'success')
    return true
  } catch (error) {
    dispararToast(error.response?.data?.erro || error.response?.data || 'Erro ao cancelar participação', 'error')
    return false
  } finally {
    carregandoCancelamentoPassageiro[reserva.idCarona] = false
  }
}

const cancelarPassageiro = async (idCarona, participacao) => {
  const motivo = motivosCancelamentoMotorista[participacao.idParticipacao]?.trim()
  if (!motivo) return
  solicitarConfirmacaoCancelamento(
    'Cancelar participação?',
    `Cancelar a participação de ${participacao.nomePassageiro}?`,
    () => efetivarCancelamentoPassageiro(idCarona, participacao, motivo)
  )
}

const efetivarCancelamentoPassageiro = async (idCarona, participacao, motivo) => {
  carregandoCancelamentoMotorista[participacao.idParticipacao] = true
  try {
    await caronaService.cancelarPassageiro(idCarona, participacao.idParticipacao, motivo)
    participacao.status = 'CANCELADO'
    formulariosCancelamentoMotorista[participacao.idParticipacao] = false
    dispararToast('Participação cancelada. O passageiro recebeu o motivo por e-mail.', 'success')
    const carona = historico.value.comoMotorista.find(item => item.idCarona === idCarona)
    if (carona?.statusCarona === 'LOTADA') carona.statusCarona = 'ATIVA'
    return true
  } catch (error) {
    dispararToast(error.response?.data?.erro || error.response?.data || 'Erro ao cancelar participação', 'error')
    return false
  } finally {
    carregandoCancelamentoMotorista[participacao.idParticipacao] = false
  }
}

const cancelarCarona = async (carona) => {
  solicitarConfirmacaoCancelamento(
    'Cancelar carona?',
    'Esta ação cancela a carona para todos os participantes. Deseja continuar?',
    () => efetivarCancelamentoCarona(carona)
  )
}

const efetivarCancelamentoCarona = async (carona) => {
  cancelandoCarona[carona.idCarona] = true
  try {
    await caronaService.cancelarCarona(carona.idCarona)
    carona.statusCarona = 'CANCELADA'
    participacoesData[carona.idCarona]?.forEach(participacao => {
      if (participacao.status === 'PENDENTE' || participacao.status === 'CONFIRMADO') {
        participacao.status = 'CANCELADO'
      }
    })
    dispararToast('Carona cancelada. Os participantes foram avisados por e-mail.', 'success')
    return true
  } catch (error) {
    dispararToast(error.response?.data?.erro || error.response?.data || 'Erro ao cancelar carona', 'error')
    return false
  } finally {
    cancelandoCarona[carona.idCarona] = false
  }
}

const solicitarConfirmacaoCancelamento = (titulo, mensagem, executar) => {
  confirmacaoCancelamento.value = { titulo, mensagem, executar }
}

const fecharConfirmacaoCancelamento = () => {
  if (!processandoConfirmacaoCancelamento.value) confirmacaoCancelamento.value = null
}

const confirmarCancelamento = async () => {
  if (!confirmacaoCancelamento.value || processandoConfirmacaoCancelamento.value) return
  processandoConfirmacaoCancelamento.value = true
  try {
    if (await confirmacaoCancelamento.value.executar()) confirmacaoCancelamento.value = null
  } finally {
    processandoConfirmacaoCancelamento.value = false
  }
}

const toggleParticipacoes = async (idCarona) => {
  participacoesVisiveis[idCarona] = !participacoesVisiveis[idCarona]
  
  if (participacoesVisiveis[idCarona] && !participacoesData[idCarona]) {
    await carregarParticipacoes(idCarona)
  }
}

const carregarParticipacoes = async (idCarona) => {
  carregandoParticipacoes[idCarona] = true
  try {
    const data = await caronaService.getParticipacoes(idCarona)
    participacoesData[idCarona] = data
  } catch (error) {
    dispararToast('Erro ao carregar solicitações', 'error')
    console.error(error)
  } finally {
    carregandoParticipacoes[idCarona] = false
  }
}

const responderParticipacao = async (idCarona, idParticipacao, acao) => {
  try {
    if (acao === 'aceitar') {
      await caronaService.aceitarPassageiro(idCarona, idParticipacao)
      dispararToast('Passageiro aceito com sucesso!', 'success')
    } else {
      await caronaService.rejeitarPassageiro(idCarona, idParticipacao)
      dispararToast('Passageiro recusado.', 'info')
    }
    // Recarregar participações para atualizar os status na UI
    await carregarParticipacoes(idCarona)
  } catch (error) {
    dispararToast(error.response?.data?.erro || error.response?.data || `Erro ao ${acao} passageiro`, 'error')
    console.error(error)
  }
}

const obterCorStatus = (status) => {
  if (status === 'CONFIRMADA' || status === 'CONFIRMADO') return 'bg-green-100 text-green-700'
  if (status === 'PENDENTE') return 'bg-yellow-100 text-yellow-700'
  if (status === 'REJEITADA' || status === 'REJEITADO') return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-700'
}

onMounted(() => {
  carregarHistorico()
})
</script>
