<template>
  <img
    v-if="url"
    :src="url"
    alt="Prévia da CNH enviada"
    class="h-12 w-20 rounded-lg border border-slate-200 object-cover"
  />
  <div v-else class="flex h-12 w-20 items-center justify-center rounded-lg bg-slate-100">
    <IdCard :size="18" class="text-slate-400" />
  </div>
</template>

<script setup>
// Prévia do documento protegido: busca o arquivo com autorização de admin
// e transforma o blob em URL de objeto para a <img> (referência MDN da task).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { IdCard } from 'lucide-vue-next'
import { adminService } from '../services/adminService.js'

const props = defineProps({
  perfilId: { type: Number, required: true }
})

const url = ref('')
let objetoUrl = null

onMounted(async () => {
  try {
    const resposta = await adminService.obterArquivoCnh(props.perfilId)
    objetoUrl = URL.createObjectURL(resposta.data)
    url.value = objetoUrl
  } catch {
    url.value = '' // sem prévia: mostra o placeholder
  }
})

onBeforeUnmount(() => {
  if (objetoUrl) URL.revokeObjectURL(objetoUrl)
})
</script>
