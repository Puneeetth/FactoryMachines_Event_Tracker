import axios from 'axios';
import type { EventRequest, BatchIngestResponse, StatsResponse, TopDefectLineResponse } from '../types';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Event APIs
export const ingestEvents = async (events: EventRequest[]): Promise<BatchIngestResponse> => {
    const response = await api.post<BatchIngestResponse>('/events/batch', events);
    return response.data;
};

// Stats APIs
export const getMachineStats = async (
    machineId: string,
    start: string,
    end: string
): Promise<StatsResponse> => {
    const response = await api.get<StatsResponse>('/stats', {
        params: { machineId, start, end },
    });
    return response.data;
};

export const getTopDefectLines = async (
    factoryId: string,
    from: string,
    to: string,
    limit: number = 10
): Promise<TopDefectLineResponse[]> => {
    const response = await api.get<TopDefectLineResponse[]>('/stats/top-defect-lines', {
        params: { factoryId, from, to, limit },
    });
    return response.data;
};

export default api;
