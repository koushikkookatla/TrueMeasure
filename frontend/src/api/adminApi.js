import axiosClient from './axiosClient';
import { triggerBlobDownload } from './applicantApi';

export const getInspectors = async () => {
  const { data } = await axiosClient.get('/admin/inspectors');
  return data;
};

export const createInspector = async (payload) => {
  const { data } = await axiosClient.post('/admin/inspectors', payload);
  return data;
};

export const toggleInspectorStatus = async (id, active) => {
  const { data } = await axiosClient.patch(`/admin/inspectors/${id}/status`, { active });
  return data;
};

export const getAdminRequests = async (status) => {
  const params = status ? { status } : {};
  const { data } = await axiosClient.get('/admin/requests', { params });
  return data;
};

export const assignInspector = async (requestId, inspectorId) => {
  const { data } = await axiosClient.put(`/admin/requests/${requestId}/assign`, { inspectorId });
  return data;
};

export const reviewRequest = async (requestId, payload) => {
  const { data } = await axiosClient.post(`/admin/requests/${requestId}/review`, payload);
  return data;
};

export const getAdminCertificates = async ({ status, search } = {}) => {
  const params = {};
  if (status) params.status = status;
  if (search) params.search = search;
  const { data } = await axiosClient.get('/admin/certificates', { params });
  return data;
};

export const revokeCertificate = async (certNo, reason) => {
  const { data } = await axiosClient.patch(`/admin/certificates/${encodeURIComponent(certNo)}/revoke`, { reason });
  return data;
};

export const downloadAdminCertificatePdf = async (certNo) => {
  const response = await axiosClient.get(`/admin/certificates/${encodeURIComponent(certNo)}/download`, {
    responseType: 'blob',
  });
  triggerBlobDownload(response.data, `${certNo}.pdf`);
};

export const getDashboardStats = async () => {
  const { data } = await axiosClient.get('/admin/dashboard/stats');
  return data;
};

export const getAuditLogs = async () => {
  const { data } = await axiosClient.get('/admin/audit-logs');
  return data;
};
