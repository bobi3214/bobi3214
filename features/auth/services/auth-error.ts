export type AuthErrorPresentation = {
  title: string;
  description: string;
  help: string;
};
export function getAuthErrorPresentation(
  error: string | undefined,
): AuthErrorPresentation {
  switch (error) {
    case "AccessDenied":
      return {
        title: "Access denied",
        description:
          "This account cannot sign in, or the provider did not return a verified email.",
        help: "Confirm the account is active and that Google is sharing a verified email address.",
      };
    case "OAuthAccountNotLinked":
      return {
        title: "Google account not linked",
        description:
          "An account already exists with this email. Sign in using your password, verify your email, then connect Google from account settings.",
        help: "For your security, Atithi never links a Google account from a signed-out email match.",
      };
    case "Configuration":
      return {
        title: "Authentication is not configured",
        description:
          "The Google provider or application authentication settings are incomplete.",
        help: "A developer should verify the Google client credentials, application secret, and authorized callback URL.",
      };
    case "Verification":
      return {
        title: "Verification link problem",
        description: "The verification request is invalid or has expired.",
        help: "Request a new verification message and use only its most recent link.",
      };
    default:
      return {
        title: "Google sign-in failed",
        description:
          "Google did not complete the authentication request, or the OAuth callback could not be processed.",
        help: "Try again. If it continues, ask a developer to check the safe development authentication diagnostics.",
      };
  }
}
