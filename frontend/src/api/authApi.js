import axiosClient from './axiosClient';

export const loginUser = async (credentials) => {
  const { data } = await axiosClient.post('/auth/login', credentials);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await axiosClient.get('/auth/me');
  return data;
};
