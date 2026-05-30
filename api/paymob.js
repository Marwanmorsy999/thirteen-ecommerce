export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { amount, billing } = req.body;
  const API_KEY = process.env.PAYMOB_API_KEY;

  try {
    // Step 1: Auth token
    const authRes = await fetch("https://accept.paymob.com/api/auth/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: API_KEY }),
    });
    const { token } = await authRes.json();

    // Step 2: Create order
    const orderRes = await fetch("https://accept.paymob.com/api/ecommerce/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        auth_token: token,
        delivery_needed: false,
        amount_cents: amount * 100,
        currency: "EGP",
        items: [],
      }),
    });
    const { id: orderId } = await orderRes.json();

    // Step 3: Payment key
    const paymentRes = await fetch("https://accept.paymob.com/api/acceptance/payment_keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        auth_token: token,
        amount_cents: amount * 100,
        expiration: 3600,
        order_id: orderId,
        billing_data: {
          first_name: billing.full_name.split(" ")[0],
          last_name: billing.full_name.split(" ")[1] || ".",
          phone_number: billing.phone,
          email: billing.email || "NA",
          apartment: "NA",
          floor: "NA",
          street: billing.address,
          building: "NA",
          shipping_method: "NA",
          postal_code: "NA",
          city: billing.city,
          country: "EG",
          state: "NA",
        },
        currency: "EGP",
        integration_id: 5692317,
      }),
    });
    const { token: paymentKey } = await paymentRes.json();

    res.status(200).json({
      iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/1048332?payment_token=${paymentKey}`,
    });
  } catch (err) {
    res.status(500).json({ error: "Payment setup failed" });
  }
}