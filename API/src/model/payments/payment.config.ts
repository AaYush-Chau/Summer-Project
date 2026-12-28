const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
};

const commissionRate = Number(
  process.env.PAYMENT_COMMISSION_RATE ?? 10
);

// Customer service fee as a PERCENTAGE of the service price
const customerFeeRate = Number(
  process.env.PAYMENT_CUSTOMER_FEE_RATE ?? 10
);

if (
  !Number.isFinite(commissionRate) ||
  commissionRate < 0 ||
  commissionRate > 100
) {
  throw new Error("Invalid PAYMENT_COMMISSION_RATE.");
}

if (
  !Number.isFinite(customerFeeRate) ||
  customerFeeRate < 0 ||
  customerFeeRate > 100
) {
  throw new Error("Invalid PAYMENT_CUSTOMER_FEE_RATE.");
}

export const paymentConfig = {
  productCode: requiredEnv("ESEWA_PRODUCT_CODE"),
  secretKey: requiredEnv("ESEWA_SECRET_KEY"),

  formUrl: requiredEnv("ESEWA_FORM_URL"),
  statusUrl: requiredEnv("ESEWA_STATUS_URL"),

  apiUrl: requiredEnv("API_URL"),
  clientUrl: requiredEnv("CLIENT_URL"),

  commissionRate,
  customerFeeRate,
};