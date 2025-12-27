export interface CreateSecretRequest {
  secret: string;
  expiresIn?: '5m' | '30m' | '1h' | '24h' | '3d' | '7d' | null;
  maxViews?: number;
  keyMode?: 'none' | 'generated' | 'custom';
  customKey?: string;
}

export interface CreateSecretResponse {
  token: string;
  secretType?: 'text' | 'pdf';
  fileName?: string;
  fileSize?: number;
  expiresAt: string | null;
  maxViews: number;
  keyMode: 'none' | 'derived';
  decryptionKey?: string; // Only present when keyMode is 'generated'
}

export interface GetSecretMetaResponse {
  secretType?: 'text' | 'pdf';
  fileName?: string;
  fileSize?: number;
  keyRequired: boolean;
  expiresAt: string | null;
  remainingViews: number;
}

export interface GetSecretResponse {
  secret: string;
  expiresAt: string | null;
  remainingViews: number;
}

export interface RevealSecretRequest {
  key: string;
}

export interface ApiError {
  error: string;
  details?: Array<{
    path: string;
    message: string;
  }>;
}

