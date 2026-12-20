const Auth = {
  saveToken: function (token) {
    localStorage.setItem(Constants.TOKEN_KEY, token);
  },

  getToken: function () {
    return localStorage.getItem(Constants.TOKEN_KEY);
  },

  clear: function () {
    localStorage.removeItem(Constants.TOKEN_KEY);
  },

  getUser: function () {
    const token = Auth.getToken();
    if (!token) return null;
    try {
      const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(
        new TextDecoder().decode(
          Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)),
        ),
      );
      if (payload.exp * 1000 < Date.now()) {
        Auth.clear();
        return null;
      }
      return payload.user;
    } catch (e) {
      Auth.clear();
      return null;
    }
  },

  isLoggedIn: function () {
    return Auth.getUser() !== null;
  },

  isAdmin: function () {
    const user = Auth.getUser();
    return user !== null && user.role === Constants.ADMIN_ROLE;
  },

  logout: function () {
    Auth.clear();
    App.updateRole();
    toastr.info("You are logged out.");
    window.location.hash = "#/signin";
  },
};
