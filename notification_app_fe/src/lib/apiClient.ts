/**
 * Axios HTTP client instance with centralized configuration.
 * All API requests must go through this instance to ensure consistent
 * timeout, error handling, and future extensibility (e.g., auth headers, retries).
 */
import axios from 'axios';
import { API_BASE_URL } from '../constants';
import { createClientLogger } from '../../../logging_middleware/src/client';

const logger = createClientLogger('api');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — log every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    logger.info(`[HTTP] ${config.method?.toUpperCase()} ${config.url}`, {
      params: config.params,
    });
    return config;
  },
  (error) => {
    logger.error('[HTTP] Request configuration error', error);
    return Promise.reject(error);
  }
);

// Response interceptor — log success and error responses
apiClient.interceptors.response.use(
  (response) => {
    logger.info(`[HTTP] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    logger.error(`[HTTP] ${status ?? 'NETWORK_ERR'} ${url}`, {
      message: error.message,
    });
    return Promise.reject(error);
  }
);

export default apiClient;
