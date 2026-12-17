<script setup>
import { computed } from 'vue'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-vue-next'
import { useToast } from '../composables/useToast.js'

const { exibir, mensagem, tipo, dispensarToast } = useToast()

const apresentacao = {
  success: {
    titulo: 'Tudo certo',
    icone: CircleCheck,
    classe: 'border-l-arreda-green text-arreda-dark',
    classeIcone: 'bg-arreda-light text-arreda-dark',
    papel: 'status',
    anuncio: 'polite'
  },
  error: {
    titulo: 'Não foi possível concluir',
    icone: CircleAlert,
    classe: 'border-l-red-500 text-red-800',
    classeIcone: 'bg-red-50 text-red-600',
    papel: 'alert',
    anuncio: 'assertive'
  },
  warning: {
    titulo: 'Atenção',
    icone: TriangleAlert,
    classe: 'border-l-amber-500 text-amber-900',
    classeIcone: 'bg-amber-50 text-amber-700',
    papel: 'status',
    anuncio: 'polite'
  },
  info: {
    titulo: 'Informação',
    icone: Info,
    classe: 'border-l-sky-500 text-sky-900',
    classeIcone: 'bg-sky-50 text-sky-700',
    papel: 'status',
    anuncio: 'polite'
  }
}

const estilo = computed(() => apresentacao[tipo.value] || apresentacao.info)
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-4 right-4 z-[1000] w-[calc(100%-2rem)] max-w-md sm:bottom-5 sm:right-5">
      <Transition name="toast">
        <section
          v-if="exibir"
          :key="`${tipo}-${mensagem}`"
          :role="estilo.papel"
          :aria-live="estilo.anuncio"
          aria-atomic="true"
          class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-l-4 border-gray-100 bg-white p-4 shadow-xl sm:p-5"
          :class="estilo.classe"
        >
          <span class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full" :class="estilo.classeIcone">
            <component :is="estilo.icone" :size="21" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1 pt-0.5">
            <p class="font-bold text-gray-900">{{ estilo.titulo }}</p>
            <p class="mt-1 break-words text-sm leading-5 text-gray-600">{{ mensagem }}</p>
          </div>
          <button
            type="button"
            aria-label="Fechar mensagem"
            class="-mr-1 -mt-1 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arreda-green"
            @click="dispensarToast"
          >
            <X :size="18" aria-hidden="true" />
          </button>
        </section>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
