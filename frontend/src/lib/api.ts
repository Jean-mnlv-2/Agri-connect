import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const aiApi = {
  createDiagnostic: async (data: FormData) => {
    const response = await api.post('/api/ai/diagnostics', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getUserDiagnostics: async (limit = 10) => {
    const response = await api.get(`/api/ai/diagnostics?limit=${limit}`);
    return response.data;
  },

  getDiagnostic: async (id: string) => {
    const response = await api.get(`/api/ai/diagnostics/${id}`);
    return response.data;
  },

  createPrediction: async (data: {
    crop: string;
    region: string;
    plantingDate: string;
    farmSize: number;
    locale: string;
    soilType?: string;
    irrigationType?: string;
    previousYield?: number;
  }) => {
    const response = await api.post('/api/ai/predictions', data);
    return response.data;
  },

  getUserPredictions: async (limit = 10) => {
    const response = await api.get(`/api/ai/predictions?limit=${limit}`);
    return response.data;
  },

  getPrediction: async (id: string) => {
    const response = await api.get(`/api/ai/predictions/${id}`);
    return response.data;
  },
};
