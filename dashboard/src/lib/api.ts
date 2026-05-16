import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const getSessions = async () => {
    const response = await api.get('/sessions');
    return response.data;
};

export const getSessionEvents = async (sessionId: string) => {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
};

export const getHeatmapData = async (pageUrl: string) => {
    const response = await api.get('/heatmap', { params: { pageUrl } });
    return response.data;
};

export default api;
