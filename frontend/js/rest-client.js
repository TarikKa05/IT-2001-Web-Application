const RestClient = {
  request: function (method, url, data, onSuccess, onError) {
    $.ajax({
      url: Constants.API_BASE_URL + url,
      type: method,
      contentType: "application/json",
      dataType: "json",
      data: data ? JSON.stringify(data) : undefined,
      beforeSend: function (xhr) {
        const token = Auth.getToken();
        if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
      },
      success: function (response) {
        if (onSuccess) onSuccess(response);
      },
      error: function (xhr) {
        RestClient.handleError(xhr, url, onError);
      },
    });
  },

  handleError: function (xhr, url, onError) {
    const message =
      xhr.responseJSON && xhr.responseJSON.error
        ? xhr.responseJSON.error
        : "Something went wrong. Please try again.";

    if (xhr.status === 401 && url !== "auth/login") {
      Auth.clear();
      App.updateRole();
      toastr.warning(message);
      window.location.hash = "#/signin";
      return;
    }
    if (xhr.status === 403) {
      toastr.error("You do not have permission to do this.");
      return;
    }
    if (xhr.status === 0) {
      toastr.error("Cannot reach the server. Is the backend running?");
      return;
    }
    if (onError) {
      onError(message, xhr.status);
    } else {
      toastr.error(message);
    }
  },

  get: function (url, onSuccess, onError) {
    RestClient.request("GET", url, null, onSuccess, onError);
  },

  post: function (url, data, onSuccess, onError) {
    RestClient.request("POST", url, data, onSuccess, onError);
  },

  put: function (url, data, onSuccess, onError) {
    RestClient.request("PUT", url, data, onSuccess, onError);
  },

  delete: function (url, onSuccess, onError) {
    RestClient.request("DELETE", url, null, onSuccess, onError);
  },
};
