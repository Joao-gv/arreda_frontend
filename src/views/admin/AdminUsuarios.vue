<template>
  <div class="space-y-4">
    <!-- Filtros -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <Search :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id="admin-busca"
          v-model="busca"
          type="search"
          placeholder="Buscar por nome ou e-mail"
          class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
      <select
        id="admin-papel"
        v-model="papel"
        class="sm:w-48 px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        <option value="">Todos os papéis</option>
        <option value="USUARIO">Usuário</option>
        <option value="ADMIN">Administrador</option>
      </select>
    </div>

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
        <div v-for="n in 5" :key="n" class="h-10 bg-slate-100 rounded-lg animate-pulse"></div>
      </div>

      <!-- Vazio -->
      <div v-else-if="usuarios.length === 0" class="p-10 text-center">
        <p class="font-bold text-slate-700">Nenhum usuário encontrado</p>
        <p class="text-sm text-slate-500 mt-1">Tente outro termo de busca ou limpe o filtro de papel.</p>
      </div>

      <!-- Tabela (rola na horizontal no celular) -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm min-w-[720px]">
          <thead class="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th class="px-4 py-3 font-semibold">Nome</th>
              <th class="px-4 py-3 font-semibold">E-mail</th>
              <th class="px-4 py-3 font-semibold">Telefone</th>
              <th class="px-4 py-3 font-semibold">Papel</th>
              <th class="px-4 py-3 font-semibold">E-mail verificado</th>
              <th class="px-4 py-3 font-semibold">Motorista</th>
              <th class="px-4 py-3 font-semibold">Cadastro</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in usuarios" :key="u.id" class="hover:bg-slate-50">
              <td class="px-4 py-3 font-semibold text-slate-800">{{ u.nome }}</td>
              <td class="px-4 py-3 text-slate-600">{{ u.email }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ u.telefone }}</td>
              <td class="px-4 py-3">
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-bold"
                  :class="u.papel === 'ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'"
                >
                  {{ u.papel === 'ADMIN' ? 'Admin' : 'Usuário' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span :class="u.emailVerificado ? 'text-emerald-600' : 'text-amber-600'" class="font-semibold">
                  {{ u.emailVerificado ? 'Sim' : 'Pendente' }}
                </span>
              </td>
              <td class="px-4 py-3 text-slate-600">{{ u.ehMotorista ? 'Sim' : 'Não' }}</td>
              <td class="px-4 py-3 text-slate-600 tabular-nums">{{ formatarData(u.criadoEm) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Paginação -->
    <div v-if="!erro && totalPaginas > 0" class="flex items-center justify-between gap-3 text-sm">
      <p class="text-slate-500">
        Página <strong class="text-slate-800">{{ paginaAtual }}</strong> de {{ totalPaginas }}
        · {{ totalElementos }} usuário(s)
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
import { ref, watch, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search } from 'lucide-vue-next'
import { adminService } from '../../services/adminService.js'

const route = useRoute()
const router = useRouter()

// Estado lido da URL: /admin/usuarios?pagina=2&busca=maria&papel=ADMIN
// A página na URL começa em 1 (mais natural para quem lê); no backend começa em 0.
const busca = ref(route.query.busca || '')
const papel = ref(route.query.papel || '')
const paginaAtual = ref(Number(route.query.pagina) || 1)

const usuarios = ref([])
const totalPaginas = ref(0)
const totalElementos = ref(0)
const carregando = ref(true)
const erro = ref('')

const carregar = async () => {
  carregando.value = true
  erro.value = ''
  try {
    const resposta = await adminService.listarUsuarios({
      busca: busca.value.trim(),
      papel: papel.value,
      pagina: paginaAtual.value - 1
    })
    usuarios.value = resposta.content
    totalPaginas.value = resposta.totalPages
    totalElementos.value = resposta.totalElements
  } catch {
    erro.value = 'Não foi possível carregar os usuários. Verifique se o backend está rodando.'
  } finally {
    carregando.value = false
  }
}

// Atualiza a URL (para o link poder ser compartilhado) e busca de novo
const atualizarUrlECarregar = () => {
  const query = {}
  if (busca.value.trim()) query.busca = busca.value.trim()
  if (papel.value) query.papel = papel.value
  if (paginaAtual.value > 1) query.pagina = String(paginaAtual.value)
  router.replace({ query })
  carregar()
}

const irParaPagina = (pagina) => {
  paginaAtual.value = pagina
  atualizarUrlECarregar()
}

// Debounce: espera 400ms sem digitar antes de buscar, para não chamar a API a cada tecla
let temporizador = null
watch(busca, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(() => {
    paginaAtual.value = 1
    atualizarUrlECarregar()
  }, 400)
})

watch(papel, () => {
  paginaAtual.value = 1
  atualizarUrlECarregar()
})

onBeforeUnmount(() => clearTimeout(temporizador))

const formatarData = (data) => (data ? new Date(data).toLocaleDateString('pt-BR') : '—')

carregar()
</script>
