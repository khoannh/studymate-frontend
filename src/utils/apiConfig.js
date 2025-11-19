/**
 * Utility function to get API base URL
 * Automatically uses /api proxy if:
 * - VITE_API_BASE_URL is not set, OR
 * - VITE_API_BASE_URL is an HTTP URL and we're running on HTTPS (production)
 */
export function getApiBase() {
  const envUrl = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL
    : null;

  // If no env URL, use proxy
  if (!envUrl) {
    return '/api';
  }

  // If env URL is HTTP and we're on HTTPS (production), force use proxy
  if (envUrl.startsWith('http://') && typeof window !== 'undefined' && window.location.protocol === 'https:') {
    console.warn('⚠️ HTTP API URL detected on HTTPS page. Using /api proxy instead.');
    return '/api';
  }

  // Otherwise, use the env URL
  return envUrl;
}

