import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { full_name, phone, address, city, email, items, total } = req.body;

  if (!full_name || !phone || !items || !total) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; font-size: 14px; color: #333;">
          ${item.name} — ${item.color} — Size ${item.size}
        </td>
        <td style="padding: 10px 0; border-bottom: 1px solid #e5e5e5; font-size: 14px; color: #333; text-align: right;">
          ${item.qty} × ${item.price.toLocaleString()} EGP
        </td>
      </tr>
    `
    )
    .join("");

  const customerEmailHtml = `
    <!DOCTYPE html>
    <html>
      <head><meta charset="utf-8"></head>
      <body style="margin: 0; padding: 0; background: #f9f9f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
        <div style="max-width: 560px; margin: 40px auto; background: #fff; border: 1px solid #e5e5e5;">
          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0; font-size: 22px; font-weight: 600; letter-spacing: 0.05em;">13</p>
            <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">Order Confirmed</p>
          </div>

          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0 0 8px; font-size: 15px;">Hi ${full_name},</p>
            <p style="margin: 0; font-size: 14px; color: #666; line-height: 1.7;">
              Your order has been received. We'll reach out on WhatsApp at <strong>${phone}</strong> to confirm shipping details and payment.
            </p>
          </div>

          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0 0 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">Your Order</p>
            <table style="width: 100%; border-collapse: collapse;">
              ${itemsHtml}
              <tr>
                <td style="padding: 16px 0 0; font-size: 14px; font-weight: 600;">Total</td>
                <td style="padding: 16px 0 0; font-size: 14px; font-weight: 600; text-align: right;">${total.toLocaleString()} EGP</td>
              </tr>
            </table>
          </div>

          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">Delivery Address</p>
            <p style="margin: 8px 0 0; font-size: 14px; color: #666;">${address}, ${city}</p>
          </div>

          <div style="padding: 24px 40px;">
            <p style="margin: 0; font-size: 12px; color: #999; line-height: 1.7;">
              Questions? Reply to this email or WhatsApp us directly.<br>
              — 13, Heavyweight Essentials
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  const ownerEmailHtml = `
    <!DOCTYPE html>
    <html>
      <head><meta charset="utf-8"></head>
      <body style="margin: 0; padding: 0; background: #f9f9f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
        <div style="max-width: 560px; margin: 40px auto; background: #fff; border: 1px solid #e5e5e5;">
          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0; font-size: 22px; font-weight: 600; letter-spacing: 0.05em;">13</p>
            <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">New Order Received</p>
          </div>

          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0 0 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">Customer</p>
            <p style="margin: 0 0 4px; font-size: 15px; font-weight: 500;">${full_name}</p>
            <p style="margin: 0 0 4px; font-size: 14px; color: #666;">${phone}</p>
            ${email ? `<p style="margin: 0 0 4px; font-size: 14px; color: #666;">${email}</p>` : ""}
            <p style="margin: 0; font-size: 14px; color: #666;">${address}, ${city}</p>
          </div>

          <div style="padding: 32px 40px; border-bottom: 1px solid #e5e5e5;">
            <p style="margin: 0 0 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #999;">Order</p>
            <table style="width: 100%; border-collapse: collapse;">
              ${itemsHtml}
              <tr>
                <td style="padding: 16px 0 0; font-size: 14px; font-weight: 600;">Total</td>
                <td style="padding: 16px 0 0; font-size: 14px; font-weight: 600; text-align: right;">${total.toLocaleString()} EGP</td>
              </tr>
            </table>
          </div>

          <div style="padding: 24px 40px;">
            <p style="margin: 0; font-size: 12px; color: #999;">
              Reply to this email or WhatsApp the customer to confirm their order.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    // Send to owner
    await resend.emails.send({
      from: "13 — Heavyweight Essentials <onboarding@resend.dev>",
      reply_to: "thirteenstudios477@gmail.com",
      to: "thirteenstudios477@gmail.com",
      subject: `New Order — ${full_name}`,
      html: ownerEmailHtml,
    });

    // Send to customer if they provided email
    if (email) {
      await resend.emails.send({
        from: "13 — Heavyweight Essentials <onboarding@resend.dev>",
        reply_to: "thirteenstudios477@gmail.com",
        to: email,
        subject: "Your order is confirmed — 13",
        html: customerEmailHtml,
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    return res.status(500).json({ error: "Failed to send email" });
  }
}
