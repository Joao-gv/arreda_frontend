import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import CadastroVeiculo from '../views/CadastroVeiculo.vue'
import OferecerCarona from '../views/OferecerCarona.vue'
import BuscarCaronas from '../views/BuscarCaronas.vue'
import MinhasReservas from '../views/MinhasReservas.vue'
import CadastroMotorista from '../views/CadastroMotorista.vue'
import CadastroUsuario from '../views/CadastroUsuario.vue'
import VerifiqueEmail from '../views/VerifiqueEmail.vue'
import ConfirmarEmail from '../views/ConfirmarEmail.vue'
import EsqueciSenha from '../views/EsqueciSenha.vue'
import RedefinirSenha from '../views/RedefinirSenha.vue'
import Perfil from '../views/Perfil.vue'
import AcessoNegado from '../views/AcessoNegado.vue'
import AdminLayout from '../views/admin/AdminLayout.vue'
import AdminVisaoGeral from '../views/admin/AdminVisaoGeral.vue'
import AdminUsuarios from '../views/admin/AdminUsuarios.vue'
import AdminMotoristasPendentes from '../views/admin/AdminMotoristasPendentes.vue'
import AdminCnhModeracao from '../views/admin/AdminCnhModeracao.vue'
import AdminCnhDetalhe from '../views/admin/AdminCnhDetalhe.vue'
import { useAuth } from '../composables/useAuth.js'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/login', name: 'Login', component: Login, meta: { unauthenticatedOnly: true } },
  { path: '/cadastro', name: 'CadastroUsuario', component: CadastroUsuario, meta: { unauthenticatedOnly: true } },
  { path: '/verifique-email', name: 'VerifiqueEmail', component: VerifiqueEmail, meta: { unauthenticatedOnly: true } },
  { path: '/confirmar-email', name: 'ConfirmarEmail', component: ConfirmarEmail }, // link do e-mail: ?token=...
  { path: '/esqueci-senha', name: 'EsqueciSenha', component: EsqueciSenha },
  { path: '/redefinir-senha', name: 'RedefinirSenha', component: RedefinirSenha },
  { path: '/perfil', name: 'Perfil', component: Perfil, meta: { requiresAuth: true } },
  { path: '/buscar-caronas', name: 'BuscarCaronas', component: BuscarCaronas }, // Qualquer um busca
  { path: '/acesso-negado', name: 'AcessoNegado', component: AcessoNegado },

  // Painel administrativo: layout próprio e rotas filhas
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true, layoutAdmin: true },
    children: [
      { path: '', name: 'AdminVisaoGeral', component: AdminVisaoGeral },
      { path: 'usuarios', name: 'AdminUsuarios', component: AdminUsuarios },
      { path: 'motoristas-pendentes', name: 'AdminMotoristasPendentes', component: AdminMotoristasPendentes },
      { path: 'cnh', name: 'AdminCnhModeracao', component: AdminCnhModeracao }, // S8-09
      { path: 'cnh/:perfilId', name: 'AdminCnhDetalhe', component: AdminCnhDetalhe } // S8-09
    ]
  },

  // Rotas Privadas (exigem login)
  { path: '/minhas-reservas', name: 'MinhasReservas', component: MinhasReservas, meta: { requiresAuth: true } },
  { path: '/seja-motorista', name: 'CadastroMotorista', component: CadastroMotorista, meta: { requiresAuth: true } },

  // Rotas de Motorista
  {
    path: '/painel-motorista',
    name: 'PainelMotorista',
    component: CadastroVeiculo,
    meta: { requiresAuth: true, requerMotorista: true }
  },
  {
    path: '/oferecer-carona',
    name: 'OferecerCarona',
    component: OferecerCarona,
    meta: { requiresAuth: true, requerMotorista: true }
  }
]

const router = createRouter({
  history: createWebHistory('/'),
  routes
})

router.beforeEach(async (to) => {
  const token = localStorage.getItem('@arreda:token')
  const ehMotorista = localStorage.getItem('@arreda:ehMotorista') === 'true'
  const exige = (chave) => to.matched.some(record => record.meta[chave])

  if (exige('unauthenticatedOnly')) {
    return token ? { path: '/' } : true
  }

  if (!exige('requiresAuth')) {
    return true
  }

  if (!token) {
    return { path: '/login' }
  }

  if (exige('requiresAdmin')) {
    // O papel vem do /usuarios/me. Se ainda não carregou (ex.: F5 na página), busca antes de decidir.
    const { user, fetchUser } = useAuth()
    if (!user.value) {
      await fetchUser()
    }
    if (user.value?.papel !== 'ADMIN') {
      return { name: 'AcessoNegado' }
    }
  }

  if (exige('requerMotorista') && !ehMotorista) {
    return { path: '/seja-motorista' }
  }

  return true
})

export default router
