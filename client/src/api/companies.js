import client from './client.js';

export const getCompanies = async (filters = {}) => {
  const { page = 1, limit = 20, search = '', industry = '', hiringStatus = '', sort = '-updatedAt' } =
    filters;

  const response = await client.get('/companies', {
    params: { page, limit, search, industry, hiringStatus, sort },
  });

  return response.data;
};

export const getCompanyById = async (id) => {
  const response = await client.get(`/companies/${id}`);
  return response.data.data.company;
};

export const getCompanyBySlug = async (slug) => {
  const response = await client.get(`/companies/slug/${slug}`);
  return response.data.data.company;
};

export const getCompanyDrives = async (companyId, filters = {}) => {
  const { page = 1, limit = 10 } = filters;

  const response = await client.get(`/companies/${companyId}/drives`, {
    params: { page, limit },
  });

  return response.data;
};

export const getCompanyStatistics = async (companyId) => {
  const response = await client.get(`/companies/${companyId}/statistics`);
  return response.data.data.stats;
};

export const getUpcomingDrives = async (filters = {}) => {
  const { page = 1, limit = 20, branch = '', graduationYear = '', cgpa = '' } = filters;

  const response = await client.get('/companies/upcoming/drives', {
    params: { page, limit, branch, graduationYear, cgpa },
  });

  return response.data;
};

export const searchCompanies = async (query, limit = 10) => {
  const response = await client.get('/companies/search/suggestions', {
    params: { q: query, limit },
  });

  return response.data.data.suggestions;
};
