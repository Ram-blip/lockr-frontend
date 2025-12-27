import { api } from './api';
import { 
  CreateSecretRequest, 
  CreateSecretResponse, 
  GetSecretResponse,
  GetSecretMetaResponse,
  RevealSecretRequest 
} from '../types';

export async function createSecret(data: CreateSecretRequest): Promise<CreateSecretResponse> {
  const response = await api.post<CreateSecretResponse>('/api/secrets', data);
  return response.data;
}

export async function getSecretMeta(token: string): Promise<GetSecretMetaResponse> {
  const response = await api.get<GetSecretMetaResponse>(`/api/secrets/${token}/meta`);
  return response.data;
}

export async function getSecret(token: string): Promise<GetSecretResponse> {
  const response = await api.get<GetSecretResponse>(`/api/secrets/${token}`);
  return response.data;
}

export async function revealSecret(token: string, data: RevealSecretRequest): Promise<GetSecretResponse> {
  const response = await api.post<GetSecretResponse>(`/api/secrets/${token}/reveal`, data);
  return response.data;
}

export async function createPdfSecret(formData: FormData): Promise<CreateSecretResponse> {
  const response = await api.post<CreateSecretResponse>('/api/secrets/pdf', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function downloadPdfSecret(token: string, key?: string): Promise<Blob> {
  const response = await api.post(`/api/secrets/${token}/reveal/pdf`, 
    { key: key || '' },
    {
      responseType: 'blob',
    }
  );
  return response.data;
}

