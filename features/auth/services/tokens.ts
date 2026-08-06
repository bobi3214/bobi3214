import "server-only";

import { clientEnv } from "@/lib/env/client";
import { passwordResetEmail, verificationEmail } from "@/lib/mail/templates";
import { sendMail } from "@/lib/mail/mailer";
import { generateSecureToken, hashToken } from "@/lib/security/token";
import { prisma } from "@/lib/database/prisma";

export const VERIFICATION_HOURS = 24;
export const RESET_MINUTES = 30;

export async function issueVerificationToken(user: {
  id: string;
  email: string;
  name: string | null;
}) {
  const rawToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + VERIFICATION_HOURS * 60 * 60 * 1000);
  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        email: user.email,
        tokenHash: hashToken(rawToken),
        expiresAt,
      },
    }),
  ]);
  const url = `${clientEnv.NEXT_PUBLIC_APP_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;
  await sendMail({
    to: user.email,
    ...verificationEmail(user.name ?? "traveler", url, VERIFICATION_HOURS),
  });
}

export async function issuePasswordResetToken(user: {
  id: string;
  email: string;
  name: string | null;
}) {
  const rawToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + RESET_MINUTES * 60 * 1000);
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    }),
    prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt },
    }),
  ]);
  const url = `${clientEnv.NEXT_PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
  await sendMail({
    to: user.email,
    ...passwordResetEmail(user.name ?? "traveler", url, RESET_MINUTES),
  });
}
