// Mock authentication data. There is no backend, so this stands in for a user table.
export const SESSION_COOKIE = "crm_session";

export const MOCK_USER = {
  name: "Alex Morgan",
  email: "admin@crm.com",
  password: "password123",
} as const;
