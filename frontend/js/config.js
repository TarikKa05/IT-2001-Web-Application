const Constants = {
  API_BASE_URL:
    window.location.origin +
    window.location.pathname.replace(/frontend\/.*$/, "backend/"),
  ADMIN_ROLE: "admin",
  CUSTOMER_ROLE: "customer",
  TOKEN_KEY: "gymclub_token",
};
