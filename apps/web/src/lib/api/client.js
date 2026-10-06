/**
 * Base API client for Technitude Big Shot.
 * Sends JSON requests with Bearer tokens and same-origin credentials,
 * isolating Admin credentials from Player credentials.
 */

const BASE_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/v1` : '/api/v1';

export function getAuthToken(endpoint = '', authRole) {
  if (typeof window === 'undefined') return null;

  if (authRole === 'admin') {
    return localStorage.getItem('bs_admin_token');
  }
  if (authRole === 'player') {
    return localStorage.getItem('bs_player_token');
  }

  // Determine based on endpoint or current location
  const isAdminEndpoint = endpoint.startsWith('/admin') || endpoint.startsWith('/auth/admin');
  const isPlayerEndpoint = endpoint.startsWith('/player') || endpoint.startsWith('/join');
  const isAdminPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdminEndpoint || (isAdminPath && !isPlayerEndpoint)) {
    return localStorage.getItem('bs_admin_token') || localStorage.getItem('bs_player_token');
  }

  return localStorage.getItem('bs_player_token') || localStorage.getItem('bs_admin_token');
}

export async function apiClient(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Automatically attach Bearer token if not explicitly provided
  if (!headers['Authorization'] && !headers['authorization']) {
    const token = getAuthToken(endpoint, options.authRole);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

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
