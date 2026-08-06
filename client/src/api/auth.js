import client from './client.js';

export const signup = async (userData) => {
  const response = await client.post('/auth/signup', userData);
  return response.data.data;
};

export const login = async (email, password) => {
  const response = await client.post('/auth/login', { email, password });
  return response.data.data;
};

export const logout = async () => {
  await client.post('/auth/logout');
};

export const getCurrentUser = async () => {
  const response = await client.get('/auth/me');
  return response.data.data.user;
};

export const updateProfile = async (updates) => {
  const response = await client.patch('/auth/profile', updates);
  return response.data.data.user;
};
