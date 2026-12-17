// Testes da regra de e-mail institucional do cadastro (S8-06).
// Rodar com: node src/utils/emailInstitucional.test.js
//
// A regra ESPELHA o EmailInstitucionalValidator do backend (branch feat/s8-05):
// - o domínio (após o ÚLTIMO @, em minúsculas) precisa estar em arreda.dominios-permitidos
// - e-mail vazio ou com formato problemático é considerado válido aqui, porque
//   quem cobre isso é o required/type="email" do formulário (no backend, @NotBlank/@Email),
//   evitando mensagens duplicadas — exatamente como o validador Java faz.
import assert from 'node:assert/strict'
import { avaliarEmailInstitucional, MENSAGEM_EMAIL_INSTITUCIONAL } from './emailInstitucional.js'

let executados = 0
let falhas = 0

const testar = (nome, afirmacoes) => {
  executados++
  try {
    afirmacoes()
    console.log(`✔ ${nome}`)
  } catch (erro) {
    falhas++
    console.error(`✖ ${nome}`)
    console.error(`   ${erro.message}`)
  }
}

testar('e-mail vazio fica a cargo do required (válido aqui)', () => {
  assert.equal(avaliarEmailInstitucional('').valido, true)
})

testar('e-mail só com espaços fica a cargo do required (válido aqui)', () => {
  assert.equal(avaliarEmailInstitucional('   ').valido, true)
})

testar('domínio externo (gmail) é rejeitado com a mensagem do backend', () => {
  const r = avaliarEmailInstitucional('joao@gmail.com')
  assert.equal(r.valido, false)
  assert.equal(r.mensagem, MENSAGEM_EMAIL_INSTITUCIONAL)
})

testar('domínio institucional ifmg.edu.br é aceito', () => {
  assert.equal(avaliarEmailInstitucional('joao@ifmg.edu.br').valido, true)
})

testar('domínio institucional academico.ifmg.edu.br é aceito', () => {
  assert.equal(avaliarEmailInstitucional('joao@academico.ifmg.edu.br').valido, true)
})

testar('domínio em maiúsculas é aceito (comparação em minúsculas)', () => {
  assert.equal(avaliarEmailInstitucional('joao@ACADEMICO.IFMG.EDU.BR').valido, true)
})

testar('subdomínio parecido é rejeitado (ifmg.edu.br.fake.com)', () => {
  assert.equal(avaliarEmailInstitucional('golpista@ifmg.edu.br.fake.com').valido, false)
})

testar('vários @ é problema de formato, não de domínio (válido aqui)', () => {
  assert.equal(avaliarEmailInstitucional('a@b@ifmg.edu.br').valido, true)
})

testar('@ no início é problema de formato, não de domínio (válido aqui)', () => {
  assert.equal(avaliarEmailInstitucional('@ifmg.edu.br').valido, true)
})

testar('espaço no fim do domínio é rejeitado, espelhando o backend (que não trima)', () => {
  assert.equal(avaliarEmailInstitucional('joao@ifmg.edu.br ').valido, false)
})

testar('a mensagem cita os dois domínios aceitos', () => {
  const mensagem = MENSAGEM_EMAIL_INSTITUCIONAL
  assert.ok(mensagem.includes('@ifmg.edu.br'), 'deve citar @ifmg.edu.br')
  assert.ok(mensagem.includes('@academico.ifmg.edu.br'), 'deve citar @academico.ifmg.edu.br')
  assert.ok(mensagem.startsWith('Use seu e-mail institucional do IFMG'), 'deve começar igual ao backend')
})

console.log(`\n${executados - falhas}/${executados} testes passaram`)
process.exit(falhas ? 1 : 0)
