import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Centralized Response Interceptor for Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected network error occurred. Please check if the server is running.';
    let validationErrors = null;

    if (error.response) {
      // The server responded with a status code outside the 2xx range
      const serverData = error.response.data;
      errorMessage = serverData.message || errorMessage;
      validationErrors = serverData.errors || null;
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'No response received from the server. Check your network or API port.';
    }

    // Return a unified rejected promise with detailed info
    return Promise.reject({
      message: errorMessage,
      validationErrors,
      status: error.response?.status,
      originalError: error,
    });
  }
);

export const tasksApi = {
  getStats: () => apiClient.get('/tasks/stats').then(res => res.data),
  getAll: (params) => apiClient.get('/tasks', { params }).then(res => res.data),
  getById: (id) => apiClient.get(`/tasks/${id}`).then(res => res.data),
  create: (taskData) => apiClient.post('/tasks', taskData).then(res => res.data),
  update: (id, taskData) => apiClient.put(`/tasks/${id}`, taskData).then(res => res.data),
  delete: (id) => apiClient.delete(`/tasks/${id}`).then(res => res.data),
};

export default apiClient;
