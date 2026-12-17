<template>
  <div class="space-y-4">
    <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <!-- Erro -->
      <div v-if="erro" class="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <p class="text-red-600 font-semibold flex-1">{{ erro }}</p>
        <button @click="carregar" class="bg-slate-900 text-white px-5 py-2.5 rounded-full font-bold hover:bg-slate-700 transition">
          Tentar de novo
        </button>
      </div>

      <!-- Carregando -->
      <div v-else-if="carregando" class="p-4 space-y-3">
        <div v-for="n in 3" :key="n" class="h-14 bg-slate-100 rounded-lg animate-pulse"></div>
      </div>

      <!-- Vazio -->
      <div v-else-if="solicitacoes.length === 0" class="p-10 text-center">
        <p class="text-3xl">🎉</p>
        <p class="font-bold text-slate-700 mt-2">Nenhuma CNH aguardando análise</p>
        <p class="text-sm text-slate-500 mt-1">Quando um motorista enviar o documento, ele aparece aqui.</p>
      </div>

      <!-- Lista -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm min-w-[760px]">
          <thead class="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th class="px-4 py-3 font-semibold">Prévia</th>
              <th class="px-4 py-3 font-semibold">Motorista</th>
              <th class="px-4 py-3 font-semibold">E-mail</th>
              <th class="px-4 py-3 font-semibold">CNH</th>
              <th class="px-4 py-3 font-semibold">Validade informada</th>
              <th class="px-4 py-3 font-semibold text-right">Ação</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="s in solicitacoes" :key="s.perfilId" class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <CnhMiniatura :perfil-id="s.perfilId" />
              </td>
              <td class="px-4 py-3 font-semibold text-slate-800">{{ s.nome }}</td>
              <td class="px-4 py-3 text-slate-600">{{ s.email }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ s.cnh }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ formatarData(s.validadeCnh) }}</td>
              <td class="px-4 py-3 text-right">
                <router-link
                  :to="{ name: 'AdminCnhDetalhe', params: { perfilId: s.perfilId }, state: { motorista: s } }"
                  class="inline-block bg-slate-900 text-white px-4 py-2 rounded-full font-bold text-xs hover:bg-slate-700 transition"
                >
                  Analisar
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Paginação -->
    <div v-if="!erro && totalPaginas > 0" class="flex items-center justify-between gap-3 text-sm">
      <p class="text-slate-500">
        Página <strong class="text-slate-800">{{ paginaAtual }}</strong> de {{ totalPaginas }}
        · {{ totalElementos }} solicitação(ões)
      </p>
      <div class="flex gap-2">
        <button
          :disabled="paginaAtual <= 1 || carregando"
          @click="irParaPagina(paginaAtual - 1)"
          class="px-4 py-2 rounded-full border border-slate-200 bg-white font-bold disabled:opacity-40 hover:bg-slate-50 transition"
        >
          Anterior
        </button>
        <button
          :disabled="paginaAtual >= totalPaginas || carregando"
          @click="irParaPagina(paginaAtual + 1)"
          class="px-4 py-2 rounded-full border border-slate-200 bg-white font-bold disabled:opacity-40 hover:bg-slate-50 transition"
        >
          Próxima
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// S8-09: lista de solicitações de CNH pendentes de moderação.
// A lista se atualiza sozinha: o carregar() roda a cada entrada na tela
// (montagem) e ao voltar do detalhe, refletindo aprovações/rejeições.
import { ref } from 'vue'
import { adminService } from '../../services/adminService.js'
import CnhMiniatura from '../../components/CnhMiniatura.vue'

const solicitacoes = ref([])
const totalPaginas = ref(0)
const totalElementos = ref(0)
const paginaAtual = ref(1)
const carregando = ref(true)
const erro = ref('')

const carregar = async () => {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await adminService.listarMotoristasPendentes({ pagina: paginaAtual.value - 1 })
    solicitacoes.value = resposta.content
    totalPaginas.value = resposta.totalPages
    totalElementos.value = resposta.totalElements
  } catch {
    erro.value = 'Não foi possível carregar as solicitações. Verifique se o backend está rodando.'
  } finally {
    carregando.value = false
  }
}

const irParaPagina = (pagina) => {
  paginaAtual.value = pagina
  carregar()
}

const formatarData = (data) => (data ? new Date(data).toLocaleDateString('pt-BR') : '—')

carregar()
</script>
