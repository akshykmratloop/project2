import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    return transporter;
  }

  return null;
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendVerificationEmail(email: string, code: string): Promise<boolean> {
  const from = process.env.SMTP_FROM || 'noreply@chatter-box.ai';
  const transport = getTransporter();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
      <h2 style="color: #1a1a2e; margin-bottom: 16px;">Email Verification</h2>
      <p style="color: #555; margin-bottom: 24px;">Use the following code to verify your email address. This code expires in 10 minutes.</p>
      <div style="background: #f4f4f8; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1a1a2e;">${code}</span>
      </div>
      <p style="color: #999; font-size: 13px;">If you did not request this, please ignore this email.</p>
    </div>
  `;

  if (transport) {
    try {
      await transport.sendMail({
        from,
        to: email,
        subject: 'Your Email Verification Code',
        html,
      });
      return true;
    } catch (err) {
      console.error('Failed to send verification email:', err);
      console.log(`[DEV FALLBACK] Email verification code for ${email}: ${code}`);
      return true;
    }
  }

  console.log(`[DEV] Email verification code for ${email}: ${code}`);
  return true;
}

export async function sendPhoneVerificationSMS(phone: string, code: string): Promise<boolean> {
  console.log(`[DEV] Phone verification code for ${phone}: ${code}`);
  return true;
}
