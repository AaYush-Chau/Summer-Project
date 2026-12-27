import axios from "axios";

export type Status = "pending" | "approved" | "rejected" | "not_submitted";

export interface Provider {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  profileImage?: string;
  service: string;
  experience?: number;
  price?: number;
  dob?: string;
  availability?: string;
  verificationStatus: Status;
  rejectionReason?: string;
  submittedAt?: string;
  documents?: { key: string; name: string }[];
}

const api = axios.create({ baseURL: "http://localhost:9005" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getProviders = async (): Promise<Provider[]> => {
  const response = await api.get<{ data: Provider[] }>("/admin/providers");
  return response.data.data;
};

export const getDocument = async (
  id: string,
  key: string,
  signal?: AbortSignal
): Promise<Blob> => {
  const response = await api.get<Blob>(
    `/admin/providers/${id}/documents/${key}`,
    { responseType: "blob", signal }
  );
  return response.data;
};

export const reviewProvider = (input: {
  id: string;
  status: "approved" | "rejected";
  reason?: string;
}) =>
  api.patch(`/admin/providers/${input.id}/verification`, {
    status: input.status,
    rejectionReason: input.reason,
  });