import nodemailer from "nodemailer";

const smtpConfigured =
  Boolean(process.env.SMTP_HOST) &&
  Boolean(process.env.SMTP_PORT) &&
  Boolean(process.env.SMTP_FROM);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure:
        String(process.env.SMTP_SECURE).toLowerCase() ===
        "true",

      auth:
        process.env.SMTP_USER &&
        process.env.SMTP_PASS
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS
            }
          : undefined
    })
  : null;

export async function sendEmail({
  to,
  subject,
  text,
  html
}) {
  if (!transporter || !to) {
    console.log("Email skipped:", {
      to,
      subject
    });

    return {
      skipped: true
    };
  }

  console.log(
    "Sending email to:",
    to
  );

  const result =
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html
    });

  console.log(
    "MAIL SENT:",
    result.messageId
  );

  return result;
}

export async function verifyEmailService() {
  if (!transporter) {
    return false;
  }

  await transporter.verify();

  return true;
}