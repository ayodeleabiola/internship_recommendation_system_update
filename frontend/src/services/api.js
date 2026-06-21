import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Student APIs
export const studentAPI = {
  createStudent: (data) => api.post('/students/', data),
  getStudent: (id) => api.get(`/students/${id}`),
  updateStudent: (id, data) => api.put(`/students/${id}`, data),
  uploadResume: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/students/${id}/resume`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Internship APIs
export const internshipAPI = {
  createInternship: (data) => api.post('/internships/', data),
  getAllInternships: () => api.get('/internships/'),
  getInternship: (id) => api.get(`/internships/${id}`),
};

// Recommendation APIs
export const recommendationAPI = {
  getRecommendations: (studentId, topK = 10) => 
    api.get(`/recommendations/student/${studentId}?top_k=${topK}`),
  submitFeedback: (studentId, internshipId, feedbackType) =>
    api.post(`/recommendations/student/${studentId}/feedback`, null, {
      params: { internship_id: internshipId, feedback_type: feedbackType },
    }),
};

export default api;