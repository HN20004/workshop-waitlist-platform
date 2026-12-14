import axios from 'axios';
import type { WorkshopStatus, RegisterRequest, RegistrationResponse } from '@/types';

// const API_BASE_URL = 'http://localhost:8000';
const API_URL = import.meta.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getWorkshopStatus = async (workshopId: number = 1): Promise<WorkshopStatus> => {
  const response = await apiClient.get<WorkshopStatus>(`/workshops/${workshopId}/status`);
  return response.data;
};

export const registerUser = async (
  workshopId: number = 1,
  data: RegisterRequest
): Promise<RegistrationResponse> => {
  const response = await apiClient.post<RegistrationResponse>(`/workshops/${workshopId}/register`, data);
  return response.data;
};

export const cancelRegistration = async (
  cancellation_token: string
): Promise<{ message: string; status: string }> => {
  const response = await apiClient.post<{ message: string; status: string }>(
    `/workshops/cancel/${cancellation_token}`
  );
  return response.data;
};

  export const fetchBatchRegistrationStatus = async (
    tokens: string[]
  ): Promise<RegistrationResponse[]> => {
    if (!tokens.length) return [];
    const response = await apiClient.post<RegistrationResponse[]>(
      '/workshops/registrations/batch-status',
      { tokens }
    );
    return response.data;
  };
