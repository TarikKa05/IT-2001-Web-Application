const PAGES = {
  "/landing": LandingPage,
  "/signin": SigninPage,
  "/signup": SignupPage,
  "/products": ProductsPage,
  "/product": ProductPage,
  "/cart": CartPage,
  "/profile": ProfilePage,
  "/admin": AdminPage,
};

const LOGIN_REQUIRED = ["/products", "/product", "/cart", "/profile"];
const ADMIN_ONLY = ["/admin"];
const GUEST_ONLY = ["/signin", "/signup"];

toastr.options = {
  positionClass: "toast-bottom-right",
  timeOut: 3000,
};

const App = {
  canOpen: function (route) {
    if ((LOGIN_REQUIRED.includes(route) || ADMIN_ONLY.includes(route)) && !Auth.isLoggedIn()) {
      toastr.info("Please sign in first.");
      window.location.hash = "#/signin";
      return false;
    }
    if (ADMIN_ONLY.includes(route) && !Auth.isAdmin()) {
      toastr.error("You do not have permission to do this.");
      window.location.hash = "#/landing";
      return false;
    }
    if (GUEST_ONLY.includes(route) && Auth.isLoggedIn()) {
      window.location.hash = "#/products";
      return false;
    }
    return true;
  },

  updateRole: function () {
    const user = Auth.getUser();
    $("body")
      .removeClass("role-guest role-customer role-admin")
      .addClass(user ? "role-" + user.role : "role-guest");
    $("#nav-user-email").text(user ? user.email : "");
    Cart.updateBadge();
  },
};

document.addEventListener("view:loaded", function (event) {
  const page = PAGES[event.detail.route];
  if (page) page.init();
});

$(document).on("click", "#logout-btn", function (event) {
  event.preventDefault();
  Auth.logout();
});

App.updateRole();
