const ProductsPage = {
  products: [],

  init: function () {
    ProductsPage.loadCategories();
    ProductsPage.load("");

    $("#category-filter")
      .off("change")
      .on("change", function () {
        ProductsPage.load($(this).val());
      });

    $("#product-list")
      .off("click")
      .on("click", ".btn-add-cart", function () {
        ProductsPage.addToCart($(this).data("id"));
      });
  },

  loadCategories: function () {
    RestClient.get("categories", function (categories) {
      const options = categories.map(
        (c) => `<option value="${c.id}">${Utils.escape(c.name)}</option>`,
      );
      $("#category-filter").html('<option value="">All categories</option>' + options.join(""));
    });
  },

  load: function (categoryId) {
    const url = categoryId ? "categories/" + categoryId + "/products" : "products";
    RestClient.get(url, ProductsPage.render);
  },

  render: function (products) {
    ProductsPage.products = products;
    $("#product-count").text(products.length + " product(s)");

    if (products.length === 0) {
      $("#product-list").html('<p class="sameSubTexts">No products in this category yet.</p>');
      return;
    }
    $("#product-list").html(products.map(ProductsPage.card).join(""));
  },

  card: function (product) {
    const available = Number(product.is_available) === 1 && Number(product.stock_quantity) > 0;
    return `
      <div class="col-12 col-md-4">
        <div class="card h-100 text-center text-black">
          <div class="card-body d-flex flex-column align-items-center">
            <h3 class="card-title"><b>${Utils.escape(product.name)}</b></h3>
            <img class="product-image" src="${Utils.productImage(product.name)}" alt="${Utils.escape(product.name)}" />
            <p class="mt-3 mb-1">${Utils.escape(product.description)}</p>
            <h4 class="mb-1"><b>${Utils.money(product.price)}</b></h4>
            <p class="mb-0">${available ? "In stock: " + product.stock_quantity : '<span class="text-danger">Not available</span>'}</p>
            <div class="mt-auto">
              <a href="#/product?id=${product.id}" class="productsButtons d-inline-block">View More</a>
              <button type="button" class="productsButtons btn-add-cart" data-id="${product.id}" ${available ? "" : "disabled"}>Add to cart</button>
            </div>
          </div>
        </div>
      </div>`;
  },

  addToCart: function (id) {
    const product = ProductsPage.products.find((p) => Number(p.id) === Number(id));
    if (!product) return;
    const inCart = Cart.items()[product.id] || 0;
    if (inCart + 1 > Number(product.stock_quantity)) {
      toastr.warning("Only " + product.stock_quantity + " piece(s) of " + product.name + " in stock.");
      return;
    }
    Cart.add(product.id, 1);
    toastr.success(product.name + " added to the cart.");
  },
};
