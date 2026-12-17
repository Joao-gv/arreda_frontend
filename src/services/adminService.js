import api from './api.js';

export const adminService = {
  // GET /api/admin/usuarios?busca=&papel=&page=&size=
  async listarUsuarios({ busca = '', papel = '', pagina = 0, tamanho = 20 } = {}) {
    const params = { page: pagina, size: tamanho, sort: 'nome,asc' };
    if (busca) params.busca = busca;
    if (papel) params.papel = papel;

    const response = await api.get('/admin/usuarios', { params });
    return response.data; // PaginaDTO<AdminUsuarioDTO>
  },

  // GET /api/admin/motoristas/pendentes?page=&size=
  async listarMotoristasPendentes({ pagina = 0, tamanho = 20 } = {}) {
    const response = await api.get('/admin/motoristas/pendentes', {
      params: { page: pagina, size: tamanho }
    });
    return response.data; // PaginaDTO<AdminMotoristaPendenteDTO>
  },

  // GET /api/admin/metricas
  async obterMetricas() {
    const response = await api.get('/admin/metricas');
    return response.data; // AdminMetricasDTO
  },

  // GET /api/admin/cnh/{perfilMotoristaId}/arquivo — documento protegido (S8-08)
  async obterArquivoCnh(perfilMotoristaId, lado = 'frente') {
    const response = await api.get(`/admin/cnh/${perfilMotoristaId}/arquivo/${lado}`, { responseType: 'blob' });
    return response; // data = Blob da imagem | headers['content-type']
  },

  // POST /api/admin/cnh/{perfilMotoristaId}/aprovar — validade conferida pela coordenação
  async aprovarCnh(perfilMotoristaId, validadeCnh) {
    const response = await api.post(`/admin/cnh/${perfilMotoristaId}/aprovar`, { validadeCnh });
    return response.data; // MotoristaCnhStatusDTO
  },

  // POST /api/admin/cnh/{perfilMotoristaId}/rejeitar — motivo obrigatório (S8-08)
  async rejeitarCnh(perfilMotoristaId, motivo) {
    const response = await api.post(`/admin/cnh/${perfilMotoristaId}/rejeitar`, { motivo });
    return response.data; // MotoristaCnhStatusDTO
  }
};
