<template>
  <div class="space-y-4">
    <router-link to="/admin/cnh" class="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900">
      <ArrowLeft :size="16" /> Voltar para a lista
    </router-link>

    <div v-if="carregando" class="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500" role="status">
      Carregando solicitação...
    </div>

    <div v-else-if="!motorista" class="rounded-2xl border border-slate-200 bg-white p-6">
      <p class="font-bold text-slate-700">Solicitação não encontrada.</p>
      <p class="mt-1 text-sm text-slate-500">Ela pode ter sido analisada por outro administrador.</p>
      <router-link to="/admin/cnh" class="mt-3 inline-block text-sm font-bold text-slate-600 underline">Voltar para a lista</router-link>
    </div>

    <template v-else>
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <!-- Documento: legível, com zoom (abrir em nova aba) -->
        <div class="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 class="text-lg font-bold text-slate-800">Documentos da CNH</h2>
          <div v-if="carregandoArquivo" class="mt-4 flex h-72 items-center justify-center rounded-xl bg-slate-100 animate-pulse" role="status">
            <span class="text-sm text-slate-500">Carregando documento...</span>
          </div>
          <div v-else-if="!urlsArquivo.frente || !urlsArquivo.verso" class="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-700" role="alert">
            {{ erroArquivo }}
          </div>
          <div v-else class="mt-4 grid gap-4">
            <div v-for="lado in ladosCnh" :key="lado.chave">
              <p class="mb-2 text-sm font-semibold text-slate-600">{{ lado.rotulo }}</p>
              <button type="button" class="block w-full cursor-zoom-in overflow-hidden rounded-xl border border-slate-200" title="Clique para abrir em nova aba" @click="abrirEmNovaAba(lado.chave)">
                <img :src="urlsArquivo[lado.chave]" :alt="`${lado.rotulo} da CNH enviada pelo motorista`" class="w-full" />
              </button>
              <button type="button" class="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 underline hover:text-slate-900" @click="abrirEmNovaAba(lado.chave)">
                <ExternalLink :size="16" /> Abrir {{ lado.rotulo.toLowerCase() }} em nova aba
              </button>
            </div>
          </div>
        </div>

        <!-- Dados + decisão -->
        <div class="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 class="text-lg font-bold text-slate-800">Dados informados</h2>
          <dl class="mt-3 space-y-2 text-sm">
            <div class="flex justify-between gap-4">
              <dt class="text-slate-500">Motorista</dt>
              <dd class="font-semibold text-slate-800">{{ motorista.nome }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-slate-500">E-mail</dt>
              <dd class="text-slate-700">{{ motorista.email }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-slate-500">CNH</dt>
              <dd class="tabular-nums text-slate-700">{{ motorista.cnh }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-slate-500">Validade informada</dt>
              <dd class="tabular-nums text-slate-700">{{ formatarData(motorista.validadeCnh) }}</dd>
            </div>
          </dl>

          <div class="mt-5">
            <label for="cnh-validade" class="block text-sm font-bold text-gray-700">Validade conferida da CNH</label>
            <input
              id="cnh-validade"
              v-model="validadeConferida"
              type="date"
              :min="hoje"
              required
              class="mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-arreda-green focus:ring-2 focus:ring-arreda-green"
            />
            <p class="mt-1 text-xs text-gray-500">Confira a data no documento antes de aprovar.</p>
          </div>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              :disabled="processando"
              class="flex-1 rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              @click="aprovar"
            >
              {{ processando === 'aprovar' ? 'Aprovando...' : 'Aprovar' }}
            </button>
            <button
              type="button"
              class="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              @click="abrirRejeicao"
            >
              Rejeitar
            </button>
          </div>
        </div>
      </div>

      <!-- Modal de rejeição: motivo obrigatório, com opções prontas + campo livre -->
      <Teleport to="body">
        <div
          v-if="modalRejeicao"
          class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
          @click.self="fecharModal"
          @keydown.esc="fecharModal"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-rejeicao-titulo"
            class="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
          >
            <h2 id="modal-rejeicao-titulo" class="text-xl font-bold text-slate-800">Rejeitar CNH</h2>
            <p class="mt-1 text-sm text-gray-600">Informe o motivo — ele será enviado ao motorista.</p>

            <fieldset class="mt-4 space-y-2">
              <legend class="text-sm font-bold text-gray-700">Motivos prontos</legend>
              <label
                v-for="opcao in opcoesRejeicao"
                :key="opcao"
                class="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm transition hover:bg-slate-50"
                :class="motivo === opcao ? 'border-slate-800 bg-slate-50 font-semibold' : ''"
              >
                <input v-model="motivo" type="radio" name="motivo-rejeicao" :value="opcao" />
                {{ opcao }}
              </label>
            </fieldset>

            <div class="mt-4">
              <label for="motivo-livre" class="block text-sm font-bold text-gray-700">Ou escreva o motivo</label>
              <textarea
                id="motivo-livre"
                v-model="motivoLivre"
                rows="3"
                maxlength="500"
                placeholder="Descreva o motivo da rejeição"
                class="mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-slate-800 focus:ring-2 focus:ring-slate-400"
              ></textarea>
            </div>

            <p v-if="erroRejeicao" class="mt-2 text-sm font-bold text-red-600" role="alert">{{ erroRejeicao }}</p>

            <div class="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                :disabled="processando"
                class="rounded-xl border border-gray-300 px-4 py-3 font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                @click="fecharModal"
              >
                Cancelar
              </button>
              <button
                type="button"
                :disabled="!motivoValido || processando"
                class="rounded-xl bg-red-600 px-4 py-3 font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                @click="rejeitar"
              >
                {{ processando === 'rejeitar' ? 'Rejeitando...' : 'Confirmar rejeição' }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>
    </template>
  </div>
</template>

<script setup>
// S8-09: detalhe da solicitação — documento legível (blob protegido), validade
// conferida e moderação (aprovar/rejeitar com motivo). Após a ação, volta para
// a lista, que se atualiza sozinha no mount.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ExternalLink } from 'lucide-vue-next'
import { adminService } from '../../services/adminService.js'
import { useToast } from '../../composables/useToast.js'

const route = useRoute()
const router = useRouter()
const { dispararToast } = useToast()

const perfilId = Number(route.params.perfilId)
const hoje = new Date().toISOString().slice(0, 10)

// O motorista chega pelo state do histórico (push com state na lista) — igual ao padrão da S7-04.
// Sobrevive a recarregamento (F5); sem state, busca na lista pendente.
const motorista = ref(typeof window.history.state?.motorista === 'object' && window.history.state.motorista ? window.history.state.motorista : null)
const carregando = ref(!motorista.value)
const carregandoArquivo = ref(true)
const urlsArquivo = ref({ frente: '', verso: '' })
const erroArquivo = ref('')
const objetosUrl = []
const ladosCnh = [
  { chave: 'frente', rotulo: 'Frente' },
  { chave: 'verso', rotulo: 'Verso' }
]

const validadeConferida = ref(motorista.value?.validadeCnh || '')
const processando = ref(false)
const modalRejeicao = ref(false)
const motivo = ref('')
const motivoLivre = ref('')
const erroRejeicao = ref('')

const opcoesRejeicao = ['Documento ilegível', 'CNH vencida', 'Dados não conferem']

const garantirMotorista = async () => {
  if (motorista.value) return
  try {
    const resposta = await adminService.listarMotoristasPendentes()
    motorista.value = resposta.content.find(s => s.perfilId === perfilId) || null
    validadeConferida.value = motorista.value?.validadeCnh || validadeConferida.value
  } catch {
    motorista.value = null
  } finally {
    carregando.value = false
  }
}

const carregarArquivo = async () => {
  carregandoArquivo.value = true
  erroArquivo.value = ''
  try {
    const [frente, verso] = await Promise.all([
      adminService.obterArquivoCnh(perfilId, 'frente'),
      adminService.obterArquivoCnh(perfilId, 'verso')
    ])
    urlsArquivo.value = {
      frente: URL.createObjectURL(frente.data),
      verso: URL.createObjectURL(verso.data)
    }
    objetosUrl.push(urlsArquivo.value.frente, urlsArquivo.value.verso)
  } catch (error) {
    urlsArquivo.value = { frente: '', verso: '' }
    erroArquivo.value = error.response?.status === 404
      ? 'Este motorista ainda não enviou as duas imagens da CNH.'
      : 'Não foi possível carregar os documentos. Tente novamente.'
  } finally {
    carregandoArquivo.value = false
  }
}

const abrirEmNovaAba = (lado) => {
  if (urlsArquivo.value[lado]) window.open(urlsArquivo.value[lado], '_blank')
}

const motivoValido = computed(() => {
  const texto = (motivo.value || motivoLivre.value || '').trim()
  return texto.length > 0
})

const abrirRejeicao = () => {
  motivo.value = ''
  motivoLivre.value = ''
  erroRejeicao.value = ''
  modalRejeicao.value = true
}

const fecharModal = () => {
  if (!processando.value) modalRejeicao.value = false
}

const motivoSelecionado = () => (motivoLivre.value.trim() || motivo.value || '').trim()

const aprovar = async () => {
  if (processando.value) return
  if (!validadeConferida.value) {
    erroRejeicao.value = ''
    dispararToast('Informe a validade conferida da CNH antes de aprovar.', 'error')
    return
  }
  processando.value = 'aprovar'
  try {
    await adminService.aprovarCnh(perfilId, validadeConferida.value)
    dispararToast('CNH aprovada! O motorista já pode publicar caronas.', 'success')
    voltarParaLista()
  } catch (error) {
    dispararToast(mensagemErro(error, 'Não foi possível aprovar a CNH.'), 'error')
  } finally {
    processando.value = false
  }
}

const rejeitar = async () => {
  if (processando.value || !motivoValido.value) return
  processando.value = 'rejeitar'
  erroRejeicao.value = ''
  try {
    await adminService.rejeitarCnh(perfilId, motivoSelecionado())
    dispararToast('CNH rejeitada. O motorista receberá o motivo por e-mail.', 'success')
    voltarParaLista()
  } catch (error) {
    erroRejeicao.value = mensagemErro(error, 'Não foi possível rejeitar a CNH.')
  } finally {
    processando.value = false
  }
}

const voltarParaLista = () => {
  modalRejeicao.value = false
  router.replace({ name: 'AdminCnhModeracao' }) // a lista se atualiza sozinha no mount
}

function mensagemErro(error, padrao) {
  const dados = error.response?.data
  if (typeof dados === 'string' && dados.trim()) return dados
  return dados?.erro || dados?.message || padrao
}

const formatarData = (data) => (data ? new Date(data).toLocaleDateString('pt-BR') : '—')

onMounted(async () => {
  await garantirMotorista()
  await carregarArquivo()
})

onBeforeUnmount(() => {
  objetosUrl.forEach(url => URL.revokeObjectURL(url))
})
</script>
