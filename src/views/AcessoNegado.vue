<template>
  <div class="flex-1 flex items-center justify-center px-4 py-16">
    <div class="max-w-md w-full text-center bg-white border border-gray-100 rounded-3xl shadow-sm p-8">
      <div class="mx-auto mb-4 w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
        <ShieldX :size="28" />
      </div>
      <p class="text-xs font-bold tracking-widest text-red-500 uppercase">Erro 403</p>
      <h2 class="mt-1 text-2xl font-extrabold text-gray-800">Acesso restrito</h2>
      <p class="mt-3 text-gray-600">
        Esta área é exclusiva para administradores do Arreda. Se você acredita que deveria ter acesso,
        fale com a equipe responsável.
      </p>
      <router-link
        to="/"
        class="mt-6 inline-block bg-arreda-green text-white px-6 py-3 rounded-full font-bold hover:bg-arreda-dark transition"
      >
        Voltar para o início
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ShieldX } from 'lucide-vue-next'
</script>
