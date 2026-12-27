export const publicRoutes = [
  "/",
  "/403",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/campaigns/:accessToken",
  "/registration/:referenceNumber",
  "/api/uploadthing",
  "/privacy-policy",
  "/terms-of-service",
  "/cookies",
  "/help",
] as const;

export const authRoutes = [
  "/auth/login",
  "/auth/redirecting",
  "/error",
] as const;

export const apiAuthPrefix = "/api/auth";

export const DEFAULT_LOGIN_REDIRECT = "/account/dashboard";

export const ADMIN_LOGIN_REDIRECT = "/account/dashboard/admin";

export const MODERATOR_LOGIN_REDIRECT = "/account/dashboard/moderator";

export const adminRoutePrefix = "/account/dashboard/admin";
export const moderatorRoutePrefix = "/account/dashboard/moderator";

export const protectedRoutePrefixes = [
  adminRoutePrefix,
  moderatorRoutePrefix,
] as const;

export const sharedRoutes = [
  "/account/dashboard/profile",
  "/account/dashboard/settings",
] as const;

export const routes = {
  home: "/",

  auth: {
    login: "/auth/login",
    register: "/auth/register",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    redirecting: "/auth/redirecting",
  },

  admin: {
    dashboard: adminRoutePrefix,

    campaigns: {
      index: `${adminRoutePrefix}/campaigns`,
      create: `${adminRoutePrefix}/campaigns/new`,
      detail: (campaignId: string) =>
        `${adminRoutePrefix}/campaigns/${encodeURIComponent(campaignId)}`,
      registrations: (campaignId: string) =>
        `${adminRoutePrefix}/campaigns/${encodeURIComponent(campaignId)}/registrations`,
      registration: (campaignId: string, registrationId: string) =>
        `${adminRoutePrefix}/campaigns/${encodeURIComponent(campaignId)}/registrations/${encodeURIComponent(registrationId)}`,
    },

    submissions: `${adminRoutePrefix}/submissions`,
  },

  moderator: {
    dashboard: moderatorRoutePrefix,
  },

  campaigns: {
    access: (accessToken: string) =>
      `/campaigns/${encodeURIComponent(accessToken)}`,
  },

  registration: {
    track: (referenceNumber: string) =>
      `/registration/${encodeURIComponent(referenceNumber)}`,
  },
} as const;
