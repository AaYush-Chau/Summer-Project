
import axios from "axios";

const API_BASE_URL = (
  (import.meta.env.VITE_APP_BASE_URL as string | undefined) ??
  "http://localhost:9005"
).replace(/\/+$/, "");

// Payment response returned by the backend.
export type DummyPaymentResponse = {
  success: boolean;
  message: string;
  payment: {
    id: string;
    transactionUuid?: string;
    serviceAmount?: number;
    customerFee?: number;
    totalAmount?: number;
    status: "Pending" | "Completed" | "Failed";
    gateway?: "dummy";
    bookingId?: string;
  };
};

// Shared authenticated API request.
const paymentRequest = async <T>(
  endpoint: string,
  data: Record<string, string>
): Promise<T> => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please log in to continue with payment.");
  }

  try {
    const response = await axios.post<T>(
      `${API_BASE_URL}/payments/${endpoint}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message ||
          "Payment request failed. Please try again."
      );
    }

    throw error;
  }
};

// STEP 1: Initiate dummy payment.
export const initiatePayment = (
  bookingId: string
): Promise<DummyPaymentResponse> => {
  return paymentRequest<DummyPaymentResponse>("initiate", {
    bookingId,
  });
};

// STEP 2: Simulate successful payment.
export const completeDummyPayment = (
  paymentId: string
): Promise<DummyPaymentResponse> => {
  return paymentRequest<DummyPaymentResponse>("dummy/complete", {
    paymentId,
  });
};

// STEP 3: Simulate failed payment.
export const failDummyPayment = (
  paymentId: string
): Promise<DummyPaymentResponse> => {
  return paymentRequest<DummyPaymentResponse>("dummy/fail", {
    paymentId,
  });
};
