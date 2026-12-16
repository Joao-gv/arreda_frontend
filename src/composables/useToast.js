import { ref } from 'vue'

const exibir = ref(false)
const mensagem = ref('')
const tipo = ref('success')
let temporizador

export function useToast() {
  const dispensarToast = () => {
    if (temporizador) {
      clearTimeout(temporizador)
      temporizador = undefined
    }
    exibir.value = false
  }

  const dispararToast = (msg, tipoAlerta = 'success') => {
    if (temporizador) clearTimeout(temporizador)

    const tiposPermitidos = ['success', 'error', 'warning', 'info']
    tipo.value = tiposPermitidos.includes(tipoAlerta) ? tipoAlerta : 'info'
    mensagem.value = msg
    exibir.value = true

    temporizador = setTimeout(dispensarToast, tipo.value === 'error' ? 7000 : 5000)
  }

  return {
    exibir,
    mensagem,
    tipo,
    dispararToast,
    dispensarToast
  }
}
