import api from './api.js';

export const cnhService = {
  // GET /api/motoristas/me/cnh — status da CNH do motorista logado (S8-07)
  async obterStatus() {
    const response = await api.get('/motoristas/me/cnh');
    return response.data; // { statusCnh, motivoRejeicao, validadeCnh, avaliadoEm }
  },

  // POST /api/motoristas/me/cnh — envia (ou reenvia) o documento (multipart, campo "arquivo").
  // Cada envio devolve o status para PENDENTE e limpa rejeições anteriores (S8-07).
  async enviar(arquivo) {
    const form = new FormData();
    form.append('arquivo', arquivo);
    const response = await api.post('/motoristas/me/cnh', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data; // MotoristaCnhStatusDTO
  }
};
