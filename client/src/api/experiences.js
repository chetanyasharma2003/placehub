import client from './client.js';

export const getExperiences = async (filters = {}) => {
  const { page = 1, limit = 10, companyId = '', role = '', year = '', difficulty = '' } = filters;

  const response = await client.get('/experiences', {
    params: { page, limit, companyId, role, year, difficulty },
  });

  return response.data;
};

export const getExperienceById = async (id) => {
  const response = await client.get(`/experiences/${id}`);
  return response.data.data.experience;
};

export const createExperience = async (data) => {
  const response = await client.post('/experiences', data);
  return response.data.data.experience;
};

export const updateExperience = async (id, data) => {
  const response = await client.patch(`/experiences/${id}`, data);
  return response.data.data.experience;
};

export const submitExperience = async (id) => {
  const response = await client.post(`/experiences/${id}/submit`);
  return response.data.data.experience;
};

export const voteOnExperience = async (id, voteType) => {
  const response = await client.post(`/experiences/${id}/vote`, { voteType });
  return response.data.data.experience;
};

export const addComment = async (experienceId, text) => {
  const response = await client.post(`/experiences/${experienceId}/comments`, { text });
  return response.data.data.comment;
};

export const getComments = async (experienceId, filters = {}) => {
  const { page = 1, limit = 10 } = filters;

  const response = await client.get(`/experiences/${experienceId}/comments`, {
    params: { page, limit },
  });

  return response.data;
};
