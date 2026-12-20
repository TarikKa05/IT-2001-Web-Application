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
    const images = {
      "WHEY PROTEIN": "Whey protein.webp",
      CREATINE: "creatin.png",
      "OMEGA 3": "omega 3.webp",
    };
    return "assets/photos/" + (images[String(name).toUpperCase()] || "protein.png");
  },

  hashParam: function (name) {
    const query = window.location.hash.split("?")[1] || "";
    return new URLSearchParams(query).get(name);
  },

  date: function (value) {
    return value ? String(value).substring(0, 16) : "-";
  },
};
