import api from './api.js';

export const cnhService = {
  // GET /api/motoristas/me/cnh — status da CNH do motorista logado (S8-07)
  async obterStatus() {
    const response = await api.get('/motoristas/me/cnh');
    return response.data; // { statusCnh, motivoRejeicao, validadeCnh, avaliadoEm }
  },

  // POST /api/motoristas/me/cnh — reenvia os dois lados do documento.
  // Cada envio devolve o status para PENDENTE e limpa rejeições anteriores (S8-07).
  async enviar(arquivoFrente, arquivoVerso) {
    const form = new FormData();
    form.append('arquivoFrente', arquivoFrente);
    form.append('arquivoVerso', arquivoVerso);
    const response = await api.post('/motoristas/me/cnh', form);
    return response.data; // MotoristaCnhStatusDTO
  }
};
