const SignupPage = {
  init: function () {
    $("#registrationForm")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        Utils.hideError("#signup-form-error");

        const user = Utils.formData("#registrationForm");
        if (user.password !== $("#repeatPassword").val()) {
          Utils.showError("#signup-form-error", "Passwords must match.");
          return;
        }

        RestClient.post(
          "auth/register",
          user,
          function (response) {
            Auth.saveToken(response.token);
            App.updateRole();
            toastr.success("Registration successful. Welcome, " + response.user.name + "!");
            window.location.hash = "#/products";
          },
          function (message) {
            Utils.showError("#signup-form-error", message);
          },
        );
      });
  },
};
