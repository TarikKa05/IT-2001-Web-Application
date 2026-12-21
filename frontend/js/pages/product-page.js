const ProductPage = {
  product: null,

  init: function () {
    const id = Utils.hashParam("id");
    if (!id) {
      window.location.hash = "#/products";
      return;
    }
    ProductPage.load(id);

    $("#product-add-cart")
      .off("click")
      .on("click", function () {
        ProductPage.addToCart();
      });
  },

  load: function (id) {
    RestClient.get("products/" + id, function (product) {
      ProductPage.render(product);
      ProductPage.loadCategories(product.id);
    }, function (message) {
      toastr.error(message);
      window.location.hash = "#/products";
    });
  },

  loadCategories: function (productId) {
    RestClient.get("product-categories", function (links) {
      const categoryIds = links
        .filter((link) => Number(link.product_id) === Number(productId))
        .map((link) => Number(link.category_id));

      RestClient.get("categories", function (categories) {
        const names = categories
          .filter((c) => categoryIds.includes(Number(c.id)))
          .map((c) => Utils.escape(c.name));
        $("#product-categories").html(names.length ? names.join(", ") : "-");
      });
    });
  },

  render: function (product) {
    ProductPage.product = product;
    const available = Number(product.is_available) === 1 && Number(product.stock_quantity) > 0;

    $("#product-name").text(product.name);
    $("#product-image").attr({ src: Utils.productImage(product.name), alt: product.name });
    $("#product-description").text(product.description || "");
    $("#product-price").text(Utils.money(product.price));
    $("#product-stock").html(available ? "In stock: " + product.stock_quantity : '<span class="text-danger">Not available</span>');
    $("#product-quantity").attr("max", product.stock_quantity);
    $("#product-add-cart").prop("disabled", !available);
  },

  addToCart: function () {
    const product = ProductPage.product;
    const quantity = parseInt($("#product-quantity").val(), 10);
    if (!product || !Number.isInteger(quantity) || quantity < 1) {
      toastr.warning("Please choose a quantity of at least 1.");
      return;
    }
    const inCart = Cart.items()[product.id] || 0;
    if (inCart + quantity > Number(product.stock_quantity)) {
      toastr.warning("Only " + product.stock_quantity + " piece(s) of " + product.name + " in stock.");
      return;
    }
    Cart.add(product.id, quantity);
    toastr.success(quantity + " x " + product.name + " added to the cart.");
  },
};
