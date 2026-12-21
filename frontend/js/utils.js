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

  productImage: function (name) {
    const value = String(name).toUpperCase();
    const images = [
      ["CREATIN", "creatin.png"],
      ["OMEGA", "omega 3.webp"],
      ["WHEY", "Whey protein.webp"],
      ["PROTEIN", "Whey protein.webp"],
    ];
    const match = images.find(([word]) => value.includes(word));
    return "assets/photos/" + (match ? match[1] : "protein.png");
  },

  hashParam: function (name) {
    const query = window.location.hash.split("?")[1] || "";
    return new URLSearchParams(query).get(name);
  },

  moveModalsToBody: function (ids) {
    ids.forEach(function (id) {
      $("body > #" + id).remove();
      $("#" + id).appendTo("body");
    });
  },

  date: function (value) {
    return value ? String(value).substring(0, 16) : "-";
  },
};
