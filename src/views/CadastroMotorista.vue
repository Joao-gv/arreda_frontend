<template>
  <div class="flex-1 bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
    <div class="max-w-2xl w-full">
      
      <div class="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
        <div class="mb-8 text-center md:text-left">
          <span class="text-xs font-bold uppercase tracking-wider bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
            Segurança Avançada
          </span>
          <h2 class="text-3xl font-extrabold text-gray-900 mt-3">Quero ser Motorista</h2>
          <p class="mt-2 text-gray-600">Envie fotos nítidas do seu documento para validação.</p>
        </div>

        <form @submit.prevent="enviarCadastroMotorista" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="md:col-span-2">
              <label class="block text-sm font-bold text-gray-700 mb-2">Número do Registro da CNH</label>
              <input v-model="cnh" type="text" maxlength="11" placeholder="Apenas números" required class="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-arreda-green" />
            </div>
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-2">Validade</label>
              <input v-model="validadeCnh" type="date" required class="w-full p-3 border border-gray-300 rounded-xl outline-none bg-white text-gray-700" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center bg-gray-50 flex flex-col items-center justify-center min-h-[140px]">
              <ImagePlus class="text-gray-400 mb-1" :size="28" />
              <span class="text-xs font-bold text-gray-600">Foto Frente</span>
              <input type="file" accept="image/jpeg,image/png" class="mt-2 text-xs" @change="selecionarArquivo($event, 'frente')" />
              <span v-if="arquivoFrente" class="mt-1 max-w-full truncate text-xs text-gray-500">{{ arquivoFrente.name }}</span>
            </div>
            <div class="border-2 border-dashed border-gray-300 rounded-2xl p-4 text-center bg-gray-50 flex flex-col items-center justify-center min-h-[140px]">
              <ImagePlus class="text-gray-400 mb-1" :size="28" />
              <span class="text-xs font-bold text-gray-600">Foto Verso</span>
              <input type="file" accept="image/jpeg,image/png" class="mt-2 text-xs" @change="selecionarArquivo($event, 'verso')" />
              <span v-if="arquivoVerso" class="mt-1 max-w-full truncate text-xs text-gray-500">{{ arquivoVerso.name }}</span>
            </div>
          </div>

          <button type="submit" :disabled="loading" class="w-full bg-arreda-green text-white font-bold py-4 rounded-xl hover:bg-arreda-dark transition shadow-md disabled:opacity-50">
            {{ loading ? 'Enviando...' : 'Enviar Documentos para Análise' }}
          </button>
        </form>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '../composables/useToast.js'
import { ImagePlus } from 'lucide-vue-next'
import { usuarioService } from '../services/usuarioService.js'

const { dispararToast } = useToast()
const router = useRouter()

const cnh = ref('')
const validadeCnh = ref('')
const arquivoFrente = ref(null)
const arquivoVerso = ref(null)
const loading = ref(false)

const selecionarArquivo = (event, lado) => {
  const arquivo = event.target.files?.[0] || null
  event.target.value = ''
  if (!arquivo) return
  if (!['image/jpeg', 'image/png'].includes(arquivo.type)) {
    dispararToast('Selecione uma imagem JPEG ou PNG.', 'error')
    return
  }
  if (arquivo.size > 2 * 1024 * 1024) {
    dispararToast('Cada imagem deve ter no máximo 2 MB.', 'error')
    return
  }
  if (lado === 'frente') arquivoFrente.value = arquivo
  else arquivoVerso.value = arquivo
}

const enviarCadastroMotorista = async () => {
  loading.value = true
  try {
    if (!arquivoFrente.value || !arquivoVerso.value) {
      dispararToast('Envie as fotos da frente e do verso da CNH.', 'error')
      return
    }
    await usuarioService.criarPerfilMotorista({
      cnh: cnh.value,
      validadeCnh: validadeCnh.value
    }, arquivoFrente.value, arquivoVerso.value)
    dispararToast('Perfil e documentos enviados para análise.', 'success')
    router.push('/perfil')
  } catch (error) {
    dispararToast(error.response?.data || error.response?.data?.erro || 'Erro ao criar perfil de motorista', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    const usuario = await usuarioService.getMe()
    if (usuario.ehMotorista) router.replace('/perfil')
  } catch {
    // A falha de consulta não impede tentar o cadastro; a API valida duplicidade.
  }
})
</script>
