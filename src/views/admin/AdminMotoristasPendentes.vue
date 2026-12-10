<template>
  <div class="space-y-4">
    <p class="text-slate-500">
      Motoristas que enviaram a CNH e aguardam aprovação. A aprovação e a rejeição chegam com a tela de moderação (S8-09).
    </p>

    <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div v-if="erro" class="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <p class="text-red-600 font-semibold flex-1">{{ erro }}</p>
        <button @click="carregar" class="bg-slate-900 text-white px-5 py-2.5 rounded-full font-bold hover:bg-slate-700 transition">
          Tentar de novo
        </button>
      </div>

      <div v-else-if="carregando" class="p-4 space-y-3">
        <div v-for="n in 3" :key="n" class="h-10 bg-slate-100 rounded-lg animate-pulse"></div>
      </div>

      <div v-else-if="motoristas.length === 0" class="p-10 text-center">
        <p class="font-bold text-slate-700">Nenhum motorista aguardando aprovação</p>
        <p class="text-sm text-slate-500 mt-1">Quando alguém enviar a CNH, ela aparece aqui.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm min-w-[640px]">
          <thead class="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th class="px-4 py-3 font-semibold">Nome</th>
              <th class="px-4 py-3 font-semibold">E-mail</th>
              <th class="px-4 py-3 font-semibold">CNH</th>
              <th class="px-4 py-3 font-semibold">Validade</th>
              <th class="px-4 py-3 font-semibold">Status</th>
              <th class="px-4 py-3 font-semibold text-right">Ação</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="m in motoristas" :key="m.perfilId" class="hover:bg-slate-50">
              <td class="px-4 py-3 font-semibold text-slate-800">{{ m.nome }}</td>
              <td class="px-4 py-3 text-slate-600">{{ m.email }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ m.cnh }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ formatarData(m.validadeCnh) }}</td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                  {{ rotuloStatus(m.statusCnh) }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <router-link
                  :to="{ name: 'AdminCnhDetalhe', params: { perfilId: m.perfilId }, state: { motorista: m } }"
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminService } from '../../services/adminService.js'

const motoristas = ref([])
const carregando = ref(true)
const erro = ref('')

const carregar = async () => {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await adminService.listarMotoristasPendentes()
    motoristas.value = resposta.content
  } catch {
    erro.value = 'Não foi possível carregar os motoristas pendentes.'
  } finally {
    carregando.value = false
  }
}

// LocalDate chega como "2027-05-10": formata sem converter fuso
const formatarData = (data) => (data ? data.split('-').reverse().join('/') : '—')

// O DTO traz statusCnh (o antigo statusValidacao não existe no backend)
const rotuloStatus = (status) => {
  const rotulos = { PENDENTE: 'Aguardando análise', APROVADA: 'Aprovada', REJEITADA: 'Rejeitada' }
  return rotulos[status] || 'Aguardando análise'
}

onMounted(carregar)
</script>
