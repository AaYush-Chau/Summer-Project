
import crypto from "node:crypto";
import axios from "axios";

import { paymentConfig } from "./payment.config";

// Generate HMAC SHA256 signature.
export const generateSignature = (message: string): string => {
  return crypto
    .createHmac("sha256", paymentConfig.secretKey)
    .update(message, "utf8")
    .digest("base64");
};

// Verify that a Base64 string is valid and canonical.
const isValidBase64 = (value: string): boolean => {
  if (
    !value ||
    value.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(value)
  ) {
    return false;
  }

  return Buffer.from(value, "base64").toString("base64") === value;
};

// Verify eSewa response signature.
export const verifySignature = (
  data: Record<string, any>
): boolean => {
  try {
    const signedFields = data.signed_field_names;
    const receivedSignature = data.signature;

    if (
      typeof signedFields !== "string" ||
      typeof receivedSignature !== "string" ||
      !isValidBase64(receivedSignature)
    ) {
      return false;
    }

    const fields = signedFields.split(",");

    if (
      fields.length === 0 ||
      fields.some(
        (field) =>
          !/^[a-zA-Z0-9_]+$/.test(field) ||
          typeof data[field] !== "string"
      ) ||
      new Set(fields).size !== fields.length
    ) {
      return false;
    }

    // Reconstruct the exact message using signed fields.
    const message = fields
      .map((field) => `${field}=${data[field]}`)
      .join(",");

    const expectedSignature = generateSignature(message);

    const expected = Buffer.from(expectedSignature, "base64");
    const received = Buffer.from(receivedSignature, "base64");

    if (expected.length !== received.length) {
      return false;
    }

    return crypto.timingSafeEqual(expected, received);
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
};

// Generate unique transaction UUID.
export const generateTransactionUuid = (): string => {
  return `SEWAKHOJ-${crypto.randomUUID()}`;
};

// Convert integer paisa into a rupee decimal string.
export const paisaToRupees = (paisa: number): string => {
  if (!Number.isSafeInteger(paisa) || paisa < 0) {
    throw new Error("Invalid payment amount in paisa.");
  }

  return (paisa / 100).toFixed(2);
};

// Generate eSewa ePay V2 payment form.
export const initiateEsewaPayment = (
  transactionUuid: string,
  totalAmountPaisa: number
) => {
  if (!transactionUuid || !transactionUuid.trim()) {
    throw new Error("Transaction UUID is required.");
  }

  if (
    !Number.isSafeInteger(totalAmountPaisa) ||
    totalAmountPaisa <= 0
  ) {
    throw new Error("Invalid payment amount.");
  }

  const totalAmount = paisaToRupees(totalAmountPaisa);

  // No additional tax or service charges are applied here.
  // Customer fee is already included in totalAmount.
  const amount = totalAmount;
  const taxAmount = "0.00";
  const productServiceCharge = "0.00";
  const productDeliveryCharge = "0.00";

  const message =
    `total_amount=${totalAmount},` +
    `transaction_uuid=${transactionUuid},` +
    `product_code=${paymentConfig.productCode}`;

  const signature = generateSignature(message);

  return {
    url: paymentConfig.formUrl,

    fields: {
      amount,
      tax_amount: taxAmount,
      total_amount: totalAmount,

      transaction_uuid: transactionUuid,
      product_code: paymentConfig.productCode,

      product_service_charge: productServiceCharge,
      product_delivery_charge: productDeliveryCharge,

      success_url:
        `${paymentConfig.apiUrl}/payments/esewa/success`,

      failure_url:
        `${paymentConfig.apiUrl}/payments/esewa/failure`,

      signed_field_names:
        "total_amount,transaction_uuid,product_code",

      signature,
    },
  };
};

// Verify transaction directly with eSewa.
export const verifyEsewaTransaction = async (
  transactionUuid: string,
  totalAmountPaisa: number
): Promise<Record<string, any>> => {
  if (!transactionUuid || !transactionUuid.trim()) {
    throw new Error("Transaction UUID is required.");
  }

  if (
    !Number.isSafeInteger(totalAmountPaisa) ||
    totalAmountPaisa <= 0
  ) {
    throw new Error("Invalid transaction amount.");
  }

  try {
    const response = await axios.get(
      paymentConfig.statusUrl,
      {
        params: {
          product_code: paymentConfig.productCode,
          total_amount: paisaToRupees(totalAmountPaisa),
          transaction_uuid: transactionUuid,
        },

        timeout: 15000,

        headers: {
          Accept: "application/json",
        },
      }
    );

    if (
      !response.data ||
      typeof response.data !== "object" ||
      Array.isArray(response.data)
    ) {
      throw new Error("Invalid response received from eSewa.");
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(
        "eSewa status API error:",
        error.response?.data || error.message
      );
    } else {
      console.error("eSewa verification error:", error);
    }

    throw new Error("Unable to verify transaction with eSewa.");
  }
};
