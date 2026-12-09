// Espelha o EmailInstitucionalValidator do backend (S8-05, feat/s8-05-dominio-institucional):
// - o domínio (após o ÚLTIMO @, em minúsculas) precisa estar em arreda.dominios-permitidos;
// - e-mail vazio ou com formato problemático é considerado válido AQUI, porque quem
//   cobre isso é o required/type="email" do formulário (no backend, @NotBlank/@Email),
//   evitando mensagens duplicadas — exatamente como o validador Java faz.
// Se a lista de domínios do backend mudar, atualize também o constant abaixo.
export const DOMINIOS_INSTITUCIONAIS = ['ifmg.edu.br', 'academico.ifmg.edu.br']

export const MENSAGEM_EMAIL_INSTITUCIONAL = 'Use seu e-mail institucional do IFMG (' +
  DOMINIOS_INSTITUCIONAIS.map(dominio => '@' + dominio).join(' ou ') + ')'

export function avaliarEmailInstitucional(email) {
  if (!email || email.trim() === '') {
    return { valido: true } // preenchimento é responsabilidade do required
  }
  const posicaoUltimoArroba = email.lastIndexOf('@')
  if (posicaoUltimoArroba <= 0 || email.indexOf('@') !== posicaoUltimoArroba) {
    return { valido: true } // formato é responsabilidade do type="email"
  }
  const dominio = email.substring(posicaoUltimoArroba + 1).toLowerCase()
  if (DOMINIOS_INSTITUCIONAIS.includes(dominio)) {
    return { valido: true }
  }
  return { valido: false, mensagem: MENSAGEM_EMAIL_INSTITUCIONAL }
}
