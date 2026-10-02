/**
 * Base API client for Technitude Big Shot.
 * Sends JSON requests with same-origin credentials and parses standard API envelope.
 */

const BASE_URL = '/api/v1';

export async function apiClient(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const config = {
    credentials: 'include',
    cache: 'no-store', // Prevent browser from caching GET requests!
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = result?.error?.message || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.code = result?.error?.code || 'HTTP_ERROR';
    err.status = response.status;
    err.fieldErrors = result?.error?.fieldErrors;
    throw err;
  }

  return result?.data;
}
