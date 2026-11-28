import axiosClient from './axiosClient';

export const triggerBlobDownload = (blob, filename) => {
  const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getMyInstruments = async () => {
  const { data } = await axiosClient.get('/applicant/instruments');
  return data;
};

export const createInstrument = async (payload) => {
  const { data } = await axiosClient.post('/applicant/instruments', payload);
  return data;
};

export const updateInstrument = async (id, payload) => {
  const { data } = await axiosClient.put(`/applicant/instruments/${id}`, payload);
  return data;
};

export const getMyRequests = async () => {
  const { data } = await axiosClient.get('/applicant/requests');
  return data;
};

export const createVerificationRequest = async (payload) => {
  const { data } = await axiosClient.post('/applicant/requests', payload);
  return data;
};

export const getMyCertificates = async () => {
  const { data } = await axiosClient.get('/applicant/certificates');
  return data;
};

export const downloadCertificatePdf = async (certNo) => {
  const response = await axiosClient.get(`/applicant/certificates/${encodeURIComponent(certNo)}/download`, {
    responseType: 'blob',
  });
  triggerBlobDownload(response.data, `${certNo}.pdf`);
};
