function escapeHtml(value: string) {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ] ?? character,
  );
}

export function verificationEmail(
  name: string,
  url: string,
  expiresHours: number,
) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Verify your Atithi email",
    text: `Namaste ${name}, verify your email within ${expiresHours} hours: ${url}`,
    html: `<p>Namaste ${safeName},</p><p>Verify your email within ${expiresHours} hours:</p><p><a href="${safeUrl}">Verify email</a></p>`,
  };
}

export function passwordResetEmail(
  name: string,
  url: string,
  expiresMinutes: number,
) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Reset your Atithi password",
    text: `Namaste ${name}, reset your password within ${expiresMinutes} minutes: ${url}`,
    html: `<p>Namaste ${safeName},</p><p>Reset your password within ${expiresMinutes} minutes:</p><p><a href="${safeUrl}">Reset password</a></p>`,
  };
}

export function notificationEmail(
  name: string,
  title: string,
  message: string,
  url: string,
) {
  const safeName = escapeHtml(name);
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const safeUrl = escapeHtml(url);
  return {
    subject: `Atithi: ${title}`,
    text: `Namaste ${name},\n\n${title}\n${message}\n\nOpen Atithi: ${url}`,
    html: `<p>Namaste ${safeName},</p><h2>${safeTitle}</h2><p>${safeMessage}</p><p><a href="${safeUrl}">Open Atithi</a></p>`,
  };
}
