const CartPage = {
  products: [],

  init: function () {
    Utils.hideError("#cart-error");
    CartPage.load();

    $("#cart-table")
      .off("click")
      .on("click", ".qty-btn", function () {
        CartPage.changeQuantity($(this).data("id"), Number($(this).data("change")));
      })
      .on("click", ".btn-remove", function () {
        Cart.set($(this).data("id"), 0);
        CartPage.render();
      });

    $("#place-order")
      .off("click")
      .on("click", function () {
        CartPage.placeOrder();
      });
  },

  load: function () {
    RestClient.get("products", function (products) {
      CartPage.products = products;
      CartPage.render();
    });
  },

  lines: function () {
    const items = Cart.items();
    return CartPage.products
      .filter((p) => items[p.id])
      .map((p) => ({ product: p, quantity: items[p.id] }));
  },

  render: function () {
    const lines = CartPage.lines();
    const tbody = $("#cart-table tbody");

    if (lines.length === 0) {
      tbody.html('<tr><td colspan="6" class="text-center py-4">Your cart is empty. <a href="#/products">Browse products</a></td></tr>');
      $("#cart-total").text("");
      $("#place-order").prop("disabled", true);
      return;
    }

    tbody.html(
      lines
        .map(
          (line) => `
        <tr>
          <td>${Utils.escape(line.product.name)}</td>
          <td>
            <div class="quantity-controls">
              <button type="button" class="qty-btn" data-id="${line.product.id}" data-change="-1">&minus;</button>
              <span class="quantity-value">${line.quantity}</span>
              <button type="button" class="qty-btn" data-id="${line.product.id}" data-change="1">+</button>
            </div>
          </td>
          <td>${line.product.stock_quantity}</td>
          <td>${Utils.money(line.product.price)}</td>
          <td>${Utils.money(line.product.price * line.quantity)}</td>
          <td><button type="button" class="btn btn-sm btn-danger btn-remove" data-id="${line.product.id}">Remove</button></td>
        </tr>`,
        )
        .join(""),
    );

    const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    $("#cart-total").text("Total: " + Utils.money(total));
    $("#place-order").prop("disabled", false);
  },

  changeQuantity: function (id, change) {
    const product = CartPage.products.find((p) => Number(p.id) === Number(id));
    const quantity = (Cart.items()[id] || 0) + change;
    if (product && quantity > Number(product.stock_quantity)) {
      toastr.warning("Only " + product.stock_quantity + " piece(s) of " + product.name + " in stock.");
      return;
    }
    Cart.set(id, quantity);
    CartPage.render();
  },

  placeOrder: function () {
    Utils.hideError("#cart-error");
    const items = CartPage.lines().map((line) => ({
      product_id: line.product.id,
      quantity: line.quantity,
    }));

    $("#place-order").prop("disabled", true);
    RestClient.post(
      "orders/place",
      { items: items },
      function (order) {
        Cart.clear();
        toastr.success("Order #" + order.id + " placed. Total: " + Utils.money(order.total_amount));
        window.location.hash = "#/profile";
      },
      function (message) {
        Utils.showError("#cart-error", message);
        $("#place-order").prop("disabled", false);
        CartPage.load();
      },
    );
  },
};
