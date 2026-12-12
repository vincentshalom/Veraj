const PAYSTACK_URL = process.env.PAYSTACK_URL || "";

export const initializePayment = async ({
  email,
  amount,
  reference,
  orderId,
}) => {
  const response = await fetch(`${PAYSTACK_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount,
      currency: "NGN",
      reference,
      callback_url: `${process.env.CLIENT_URL}/payment/callback`,
      metadata: {
        orderId: orderId.toString(),
      },
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(result.message || "Unable to initialize payment");
  }

  return result.data;
};

export const verifyPayment = async (reference) => {
  const response = await fetch(
    `${PAYSTACK_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    },
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(result.message || "Unable to verify payment");
  }

  return result.data;
};
