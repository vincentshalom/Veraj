import PaystackPop from "@paystack/inline-js";

async function initialisePaymentRequest() {
  try {
    const req = await fetch(
      `https://api.paystack.co/transaction/initialize`,
      {},
    );
  } catch (error) {}
}
