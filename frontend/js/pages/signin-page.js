const SigninPage = {
  init: function () {
    $("#signinForm")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        Utils.hideError("#signin-form-error");

        RestClient.post(
          "auth/login",
          Utils.formData("#signinForm"),
          function (response) {
            Auth.saveToken(response.token);
            App.updateRole();
            toastr.success("Welcome back, " + response.user.name + "!");
            window.location.hash = Auth.isAdmin() ? "#/admin" : "#/products";
          },
          function (message) {
            Utils.showError("#signin-form-error", message);
          },
        );
      });
  },
};
