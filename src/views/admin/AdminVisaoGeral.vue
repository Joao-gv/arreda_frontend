<template>
  <div class="space-y-6">
    <p class="text-slate-500">Números gerais da plataforma, calculados pelo backend no momento da consulta.</p>

    <!-- Erro -->
    <div v-if="erro" class="bg-white border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-4">
      <p class="text-red-600 font-semibold flex-1">{{ erro }}</p>
      <button @click="carregar" class="bg-slate-900 text-white px-5 py-2.5 rounded-full font-bold hover:bg-slate-700 transition">
        Tentar de novo
      </button>
    </div>

    <!-- Cartões -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div
        v-for="cartao in cartoes"
        :key="cartao.chave"
        class="bg-white border border-slate-200 rounded-2xl p-5"
      >
        <div class="flex items-center justify-between">
          <p class="text-sm font-semibold text-slate-500">{{ cartao.titulo }}</p>
          <span class="w-9 h-9 rounded-xl flex items-center justify-center" :class="cartao.cor">
            <component :is="cartao.icone" :size="18" />
          </span>
        </div>

        <div v-if="carregando" class="mt-4 h-9 w-20 bg-slate-100 rounded-lg animate-pulse"></div>
        <p v-else class="mt-3 text-3xl font-extrabold text-slate-800 tabular-nums">
          {{ metricas?.[cartao.chave] ?? 0 }}
        </p>
        <p class="mt-1 text-xs text-slate-400">{{ cartao.detalhe }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Users, BadgeCheck, CalendarDays, Flag } from 'lucide-vue-next'
import { adminService } from '../../services/adminService.js'

const metricas = ref(null)
const carregando = ref(true)
const erro = ref('')

const cartoes = [
  { chave: 'totalUsuarios', titulo: 'Usuários', detalhe: 'Contas cadastradas', icone: Users, cor: 'bg-sky-50 text-sky-600' },
  { chave: 'motoristasAprovados', titulo: 'Motoristas aprovados', detalhe: 'CNH com status APROVADO', icone: BadgeCheck, cor: 'bg-emerald-50 text-emerald-600' },
  { chave: 'caronasNoMes', titulo: 'Caronas no mês', detalhe: 'Com partida no mês atual', icone: CalendarDays, cor: 'bg-amber-50 text-amber-600' },
  { chave: 'caronasConcluidas', titulo: 'Caronas concluídas', detalhe: 'Desde o início', icone: Flag, cor: 'bg-violet-50 text-violet-600' }
]

const carregar = async () => {
  carregando.value = true
  erro.value = ''
  try {
    metricas.value = await adminService.obterMetricas()
  } catch {
    erro.value = 'Não foi possível carregar as métricas. Verifique se o backend está rodando.'
  } finally {
    carregando.value = false
  }
}

onMounted(carregar)
</script>
