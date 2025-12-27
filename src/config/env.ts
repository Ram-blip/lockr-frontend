/**
 * Frontend environment variable validation
 * Vite exposes env vars via import.meta.env
 */

interface FrontendEnvConfig {
  API_BASE_URL: string;
  MODE: 'development' | 'production';
}

function validateFrontendEnv(): FrontendEnvConfig {
  const errors: string[] = [];

  // 1. VITE_API_BASE_URL (optional, default: http://localhost:4000)
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
  
  try {
    new URL(API_BASE_URL);
  } catch {
    errors.push('VITE_API_BASE_URL must be a valid URL');
  }

  // 2. MODE (set by Vite automatically)
  const MODE = import.meta.env.MODE as FrontendEnvConfig['MODE'];

  if (errors.length > 0) {
    throw new Error(
      `Frontend environment validation failed:\n${errors.map(e => `  - ${e}`).join('\n')}`
    );
  }

  return {
    API_BASE_URL,
    MODE,
  };
}

// Validate and export
export const env = validateFrontendEnv();

// Log in development
if (env.MODE === 'development') {
  console.log('✓ Frontend environment validated');
  console.log(`  - API_BASE_URL: ${env.API_BASE_URL}`);
  console.log(`  - MODE: ${env.MODE}`);
}

