<template>
  <div class="min-h-screen flex flex-col md:flex-row bg-slate-100">
    <!-- Menu lateral (no celular vira uma barra no topo) -->
    <aside class="bg-slate-900 text-slate-200 md:w-64 md:min-h-screen flex md:flex-col">
      <div class="px-5 py-4 md:py-6 border-b border-slate-800 hidden md:block">
        <router-link to="/" class="flex items-center gap-2 text-white">
          <Car :size="26" />
          <span class="text-2xl font-extrabold tracking-tight">arreda</span>
        </router-link>
        <p class="mt-1 text-xs font-bold tracking-widest text-emerald-400 uppercase">Painel admin</p>
      </div>

      <nav class="flex md:flex-col gap-1 p-2 md:p-3 overflow-x-auto w-full">
        <router-link
          v-for="item in itensMenu"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap hover:bg-slate-800 transition"
          :class="estaAtivo(item) ? 'bg-slate-800 text-white' : 'text-slate-300'"
        >
          <component :is="item.icone" :size="18" />
          {{ item.titulo }}
        </router-link>
      </nav>
    </aside>

    <!-- Área de conteúdo -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between gap-4">
        <div class="min-w-0">
          <p class="text-xs font-bold tracking-widest text-slate-400 uppercase md:hidden">Painel admin</p>
          <h1 class="text-xl font-extrabold text-slate-800 truncate">{{ tituloPagina }}</h1>
        </div>
        <div class="flex items-center gap-3">
          <span class="hidden sm:inline text-sm text-slate-500">{{ user?.nome }}</span>
          <router-link
            to="/"
            class="flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-full px-4 py-2 transition"
          >
            <ArrowLeft :size="16" /> Voltar ao app
          </router-link>
        </div>
      </header>

      <main class="flex-1 p-4 md:p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Car, ArrowLeft, LayoutDashboard, Users, IdCard, BadgeCheck } from 'lucide-vue-next'
import { useAuth } from '../../composables/useAuth.js'

const route = useRoute()
const { user } = useAuth()

const itensMenu = [
  { titulo: 'Visão geral', to: '/admin', nome: 'AdminVisaoGeral', icone: LayoutDashboard },
  { titulo: 'Usuários', to: '/admin/usuarios', nome: 'AdminUsuarios', icone: Users },
  { titulo: 'Motoristas pendentes', to: '/admin/motoristas-pendentes', nome: 'AdminMotoristasPendentes', icone: IdCard },
  { titulo: 'Moderação de CNH', to: '/admin/cnh', nome: 'AdminCnhModeracao', nomesFilhos: ['AdminCnhDetalhe'], icone: BadgeCheck }
]

const estaAtivo = (item) => route.name === item.nome || (item.nomesFilhos || []).includes(route.name)

const tituloPagina = computed(() => {
  const item = itensMenu.find(estaAtivo)
  return item ? item.titulo : 'Painel admin'
})
</script>
