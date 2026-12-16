<template>
  <div class="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
    <div class="max-w-2xl w-full bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
      
      <div class="text-center mb-8">
        <h2 class="text-3xl font-extrabold text-gray-900">Criar sua Conta</h2>
        <p class="mt-2 text-gray-600">Seja bem-vindo ao Arreda! Preencha seus dados para começar.</p>
      </div>

      <form @submit.prevent="handleCadastro" class="space-y-6">

        <div class="mb-6 flex flex-col items-center">
          <label
            for="foto-perfil-cadastro"
            class="group flex cursor-pointer flex-col items-center gap-3 rounded-2xl p-2 focus-within:outline-none focus-within:ring-2 focus-within:ring-arreda-green focus-within:ring-offset-2"
          >
            <span class="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-300 bg-arreda-light text-arreda-dark transition group-hover:border-arreda-green">
              <img v-if="previewFoto" :src="previewFoto" alt="Prévia da foto de perfil" class="h-full w-full object-cover" />
              <span v-else class="flex flex-col items-center gap-1 text-xs font-semibold">
                <Camera :size="28" aria-hidden="true" />
                Adicionar
              </span>
            </span>
            <span class="text-sm font-bold text-arreda-dark">{{ previewFoto ? 'Trocar foto' : 'Adicionar foto (opcional)' }}</span>
            <input
              id="foto-perfil-cadastro"
              type="file"
              accept="image/jpeg,image/png"
              class="sr-only"
              aria-describedby="foto-perfil-ajuda"
              @change="handleFotoUpload"
            />
          </label>
          <button
            v-if="previewFoto"
            type="button"
            class="mt-1 rounded-lg px-3 py-1 text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arreda-green"
            @click="removerFoto"
          >
            Remover foto
          </button>
          <p id="foto-perfil-ajuda" class="mt-1 text-center text-xs text-gray-500">JPEG ou PNG, até 2 MB.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="md:col-span-2">
            <label class="block text-sm font-bold text-gray-700 mb-1">Nome Completo</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <User class="text-gray-400 mr-3" :size="20" />
              <input v-model="form.nome" type="text" placeholder="Seu nome completo" required class="w-full bg-transparent outline-none" />
            </div>
          </div>

          <div>
            <label for="cadastro-email" class="block text-sm font-bold text-gray-700 mb-1">E-mail Acadêmico</label>
            <div
              class="flex items-center p-3 border rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition"
              :class="erroEmail ? 'border-red-400' : 'border-gray-300'"
            >
              <Mail class="text-gray-400 mr-3" :size="20" />
              <input
                id="cadastro-email"
                v-model="form.email"
                name="email"
                autocomplete="email"
                type="email"
                placeholder="nome@academico.ifmg.edu.br"
                required
                class="w-full bg-transparent outline-none"
                @blur="validarCampoEmail"
                @input="reavaliarSeTocado"
              />
            </div>
            <p v-if="erroEmail" class="mt-1 text-xs font-bold text-red-600" role="alert">{{ erroEmail }}</p>
            <p v-else class="mt-1 text-xs text-gray-500">Use seu e-mail do IFMG</p>
            <p class="mt-0.5 text-xs text-gray-400">O Arreda é exclusivo da comunidade do IFMG.</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">WhatsApp</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <Phone class="text-gray-400 mr-3" :size="20" />
              <input v-model="form.telefone" type="tel" placeholder="31999999999" required class="w-full bg-transparent outline-none" />
            </div>
          </div>

          <!--
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">CPF</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <IdCard class="text-gray-400 mr-3" :size="20" />
              <input v-model="form.cpf" type="text" maxlength="11" placeholder="Apenas números" required class="w-full bg-transparent outline-none" />
            </div>
          </div>
          -->

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">O que você é no IFMG?</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <select v-model="form.tipoAcademico" required class="w-full bg-transparent outline-none text-gray-700 appearance-none">
                <option value="ALUNO">Aluno</option>
                <option value="PROFESSOR">Professor</option>
                <option value="SERVIDOR">TAE / Servidor</option>
              </select>
            </div>
          </div>
          
        </div>
        

        <div class="pt-4 border-t border-gray-100">
          <label class="block text-base font-bold text-gray-800 mb-3 text-center">Como você pretende utilizar o Arreda!?</label>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label 
              :class="['p-4 border-2 rounded-2xl cursor-pointer flex items-center gap-4 transition', form.intencao === 'passageiro' ? 'border-arreda-green bg-arreda-light bg-opacity-30' : 'border-gray-200 hover:border-gray-300']"
            >
              <input type="radio" v-model="form.intencao" value="passageiro" class="accent-arreda-green h-5 w-5" />
              <div>
                <span class="block font-bold text-gray-800">Quero usar carona</span>
                <span class="text-xs text-gray-500">Vou buscar viagens e ir de passageiro.</span>
              </div>
            </label>

            <label 
              :class="['p-4 border-2 rounded-2xl cursor-pointer flex items-center gap-4 transition', form.intencao === 'motorista' ? 'border-arreda-green bg-arreda-light bg-opacity-30' : 'border-gray-200 hover:border-gray-300']"
            >
              <input type="radio" v-model="form.intencao" value="motorista" class="accent-arreda-green h-5 w-5" />
              <div>
                <span class="block font-bold text-gray-800">Quero oferecer carona</span>
                <span class="text-xs text-gray-500">Vou dirigir e dividir os custos do combustível.</span>
              </div>
            </label>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">Senha</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <Lock class="text-gray-400 mr-3" :size="20" />
              <input v-model="form.senha" type="password" required class="w-full bg-transparent outline-none" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">Confirmar Senha</label>
            <div class="flex items-center p-3 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-arreda-green transition">
              <Lock class="text-gray-400 mr-3" :size="20" />
              <input v-model="form.confirmarSenha" type="password" required class="w-full bg-transparent outline-none" />
            </div>
          </div>
        </div>

        <button type="submit" :disabled="loading" class="w-full bg-arreda-green text-white font-bold py-4 rounded-xl hover:bg-arreda-dark transition text-lg shadow-md disabled:opacity-50">
          {{ loading ? 'Processando...' : 'Concluir Cadastro' }}
        </button>

      </form>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '../composables/useToast.js'
import { User, Mail, Phone, Lock, Camera } from 'lucide-vue-next'
import { usuarioService } from '../services/usuarioService.js'
import { avaliarEmailInstitucional } from '../utils/emailInstitucional.js'

const router = useRouter()
const { dispararToast } = useToast()
const loading = ref(false)

// Erro de e-mail exibido junto ao campo: vem da validação local (no blur)
// ou da mensagem do backend quando o cadastro é rejeitado (S8-06).
const erroEmail = ref('')

const form = ref({
  nome: '',
  email: '',
  telefone: '',
  cpf: '',
  tipoAcademico: 'ALUNO',
  intencao: 'passageiro', // valor padrão
  senha: '',
  confirmarSenha: '',
  foto: null
})

const previewFoto = ref(null)

const liberarPreviewFoto = () => {
  if (previewFoto.value) URL.revokeObjectURL(previewFoto.value)
  previewFoto.value = null
}

onBeforeUnmount(liberarPreviewFoto)

const validarCampoEmail = () => {
  const avaliacao = avaliarEmailInstitucional(form.value.email)
  erroEmail.value = avaliacao.valido ? '' : avaliacao.mensagem
}

// Depois do primeiro blur, reavalia a cada tecla para o erro sumir ao corrigir
const reavaliarSeTocado = () => {
  if (erroEmail.value) validarCampoEmail()
}

const handleFotoUpload = (event) => {
  const input = event.target
  const arquivo = input.files?.[0]
  input.value = ''
  if (!arquivo) return

  if (!['image/jpeg', 'image/png'].includes(arquivo.type)) {
    dispararToast('Selecione uma imagem JPEG ou PNG.', 'error')
    return
  }
  if (arquivo.size > 2 * 1024 * 1024) {
    dispararToast('A foto deve ter no máximo 2 MB.', 'error')
    return
  }

  liberarPreviewFoto()
  form.value.foto = arquivo
  previewFoto.value = URL.createObjectURL(arquivo)
}

const removerFoto = () => {
  form.value.foto = null
  liberarPreviewFoto()
}

const handleCadastro = async () => {
  if (form.value.senha !== form.value.confirmarSenha) {
    dispararToast('As senhas não coincidem!', 'error')
    return
  }

  loading.value = true
  try {
    await usuarioService.register({
      nome: form.value.nome,
      email: form.value.email,
      senha: form.value.senha,
      telefone: form.value.telefone
    }, form.value.foto)

    // O login só é liberado após a confirmação do e-mail; o e-mail vai pelo state, não pela URL.
    dispararToast('Cadastro realizado! Confirme seu e-mail para entrar.', 'success')
    router.push({ name: 'VerifiqueEmail', state: { email: form.value.email.trim() } })
  } catch (error) {
    const dadosErro = error.response?.data

    // S8-06: rejeição de e-mail institucional vem como lista de validação
    // ({ campo: 'email', mensagem: ... }) — exibida junto ao campo, não no toast.
    if (Array.isArray(dadosErro)) {
      const erroEmailBackend = dadosErro.find(erro => erro.campo === 'email')
      if (erroEmailBackend) {
        erroEmail.value = erroEmailBackend.mensagem
      }
      const outroErro = dadosErro.find(erro => erro.campo !== 'email')
      if (outroErro) {
        dispararToast(outroErro.mensagem, 'error')
      }
      return
    }

    const errorMessage = dadosErro?.erro || 'Erro ao realizar cadastro.'
    dispararToast(errorMessage, 'error')
  } finally {
    loading.value = false
  }
}
</script>
