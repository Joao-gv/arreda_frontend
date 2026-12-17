<template>
  <div v-if="urls.length" class="flex gap-1">
    <img v-for="(url, indice) in urls" :key="url" :src="url" :alt="`Prévia ${indice === 0 ? 'da frente' : 'do verso'} da CNH`" class="h-12 w-20 rounded-lg border border-slate-200 object-cover" />
  </div>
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

const urls = ref([])
const objetosUrl = []

onMounted(async () => {
  const respostas = await Promise.allSettled([
    adminService.obterArquivoCnh(props.perfilId, 'frente'),
    adminService.obterArquivoCnh(props.perfilId, 'verso')
  ])
  urls.value = respostas.filter(r => r.status === 'fulfilled').map(r => {
    const url = URL.createObjectURL(r.value.data)
    objetosUrl.push(url)
    return url
  })
})

onBeforeUnmount(() => {
  objetosUrl.forEach(url => URL.revokeObjectURL(url))
})
</script>
