import axios from "axios";

const API_BASE_URL = "http://localhost:9005";

const authHeaders = () => {
  const token = localStorage.getItem("access_token");

  return {
    Authorization: `Bearer ${token}`,
  };
};

// Get the logged-in provider's profile and verification status
export const getProviderProfile = async () => {
  const response = await axios.get(
    `${API_BASE_URL}/provider/details`,
    {
      headers: authHeaders(),
    }
  );

  return response.data;
};

// Create a new provider profile
export const createProviderProfile = async (formData: FormData) => {
  const response = await axios.post(
    `${API_BASE_URL}/provider/details`,
    formData,
    {
      headers: authHeaders(),
    }
  );

  return response.data;
};

// Update and resubmit a rejected provider profile
export const updateProviderProfile = async (formData: FormData) => {
  const response = await axios.put(
    `${API_BASE_URL}/provider/details`,
    formData,
    {
      headers: authHeaders(),
    }
  );

  return response.data;
};

// Get an individual provider's profile
export const getProviderProfileById = async (providerId: string) => {
  const response = await axios.get(
    `${API_BASE_URL}/provider/${providerId}`
  );

  return response.data;
};

// Get provider profile image URL
export const getProviderProfileImageUrl = (providerId: string) => {
  return `${API_BASE_URL}/provider/${providerId}/image`;
};