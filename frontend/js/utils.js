const Utils = {
  formData: function (selector) {
    const data = {};
    $(selector)
      .serializeArray()
      .forEach(function (field) {
        data[field.name] = field.value.trim();
      });
    return data;
  },

  showError: function (selector, message) {
    $(selector).text(message).removeClass("d-none");
  },

  hideError: function (selector) {
    $(selector).text("").addClass("d-none");
  },

  escape: function (value) {
    return $("<div>")
      .text(value ?? "")
      .html();
  },

  money: function (value) {
    return Number(value).toFixed(2) + "$";
  },
};
