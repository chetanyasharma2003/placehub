import client from './client.js';

export const getCompanies = async (filters = {}) => {
  const { page = 1, limit = 20, search = '', industry = '', hiringStatus = '' } = filters;

  const response = await client.get('/companies', {
    params: { page, limit, search, industry, hiringStatus },
  });

  return response.data;
};

export const getCompanyById = async (id) => {
  const response = await client.get(`/companies/${id}`);
  return response.data.data;
};

export const getCompanyBySlug = async (slug) => {
  const response = await client.get(`/companies/${slug}`);
  return response.data.data;
};

export const getCompanyDrives = async (companyId, filters = {}) => {
  return { data: [] };
};

export const getCompanyStatistics = async (companyId) => {
  return {};
};

export const getUpcomingDrives = async (filters = {}) => {
  const response = await client.get('/companies', {
    params: { page: 1, limit: 8 },
  });

  return response.data;
};

export const searchCompanies = async (query, limit = 10) => {
  const response = await client.get('/companies', {
    params: { search: query, limit },
  });

  return response.data.data || [];
};
