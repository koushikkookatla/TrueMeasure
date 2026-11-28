import axiosClient from './axiosClient';

export const verifyByCertificateNumber = async (certNo) => {
  const { data } = await axiosClient.get(`/public/verify/certificate/${encodeURIComponent(certNo)}`);
  return data;
};

export const verifyBySerialNumber = async (serialNumber) => {
  const { data } = await axiosClient.get(`/public/verify/serial/${encodeURIComponent(serialNumber)}`);
  return data;
};
