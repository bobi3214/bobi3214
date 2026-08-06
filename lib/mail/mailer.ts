import "server-only";

import nodemailer from "nodemailer";

import { serverEnv } from "@/lib/env/server";

type Mail = { to: string; subject: string; text: string; html: string };

export async function sendMail(mail: Mail) {
  if (
    !serverEnv.SMTP_HOST ||
    !serverEnv.SMTP_USER ||
    !serverEnv.SMTP_PASSWORD
  ) {
    if (serverEnv.NODE_ENV === "development")
      console.info(`[Atithi development email] ${mail.subject}\n${mail.text}`);
    return { delivered: false, developmentFallback: true };
  }
  const transporter = nodemailer.createTransport({
    host: serverEnv.SMTP_HOST,
    port: serverEnv.SMTP_PORT,
    secure: serverEnv.SMTP_PORT === 465,
    auth: { user: serverEnv.SMTP_USER, pass: serverEnv.SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transporter.sendMail({ from: serverEnv.EMAIL_FROM, ...mail });
  return { delivered: true, developmentFallback: false };
}
