export const AUTH_TOKEN_KEY = "fh_admin_token";
export const PENDING_EMAIL_KEY = "fh_admin_pending_email";

export const getAuthToken = async (): Promise<string | null> => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const clearAuth = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(PENDING_EMAIL_KEY);
};

export const setPendingEmail = (email: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(PENDING_EMAIL_KEY, email);
};

export const getPendingEmail = (): string => {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(PENDING_EMAIL_KEY) ?? "";
};

