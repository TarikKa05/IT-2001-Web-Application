const ProfilePage = {
  init: function () {
    Utils.moveModalsToBody(["order-modal"]);
    Utils.hideError("#profile-form-error");
    ProfilePage.loadProfile();
    ProfilePage.loadOrders();

    $("#profileForm")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        ProfilePage.save(Utils.formData("#profileForm"));
      });

    $("#orders-table")
      .off("click")
      .on("click", ".btn-order-details", function () {
        ProfilePage.openOrder($(this).data("id"));
      });
  },

  loadProfile: function () {
    RestClient.get("auth/me", ProfilePage.renderProfile);
  },

  renderProfile: function (user) {
    $("#profile-greeting").text(user.name);
    $("#profileName").val(user.name);
    $("#profileUsername").val(user.username);
    $("#profileEmail").val(user.email);
    $("#profilePhone").val(user.phone_number);
    $("#profileBirthDate").val(user.date_of_birth);
    $("#profilePassword").val("");
  },

  save: function (user) {
    Utils.hideError("#profile-form-error");
    if (user.password === "") {
      delete user.password;
    }
    RestClient.put(
      "auth/me",
      user,
      function (updated) {
        toastr.success("Your profile was saved.");
        ProfilePage.renderProfile(updated);
      },
      function (message) {
        Utils.showError("#profile-form-error", message);
      },
    );
  },

  loadOrders: function () {
    RestClient.get("orders", ProfilePage.renderOrders);
  },

  renderOrders: function (orders) {
    const spent = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
    $("#stat-orders").text(orders.length);
    $("#stat-spent").text(Utils.money(spent));
    $("#stat-last").text(orders.length ? Utils.date(orders[0].order_date) : "-");

    const tbody = $("#orders-table tbody");
    if (orders.length === 0) {
      tbody.html('<tr><td colspan="4" class="text-center py-4">You have no orders yet. <a href="#/products">Start shopping</a></td></tr>');
      return;
    }
    tbody.html(
      orders
        .map(
          (order) => `
        <tr>
          <td>${order.id}</td>
          <td>${Utils.date(order.order_date)}</td>
          <td>${Utils.money(order.total_amount)}</td>
          <td><button type="button" class="btn btn-sm btn-primary btn-order-details" data-id="${order.id}">Details</button></td>
        </tr>`,
        )
        .join(""),
    );
  },

  openOrder: function (id) {
    RestClient.get("orders/" + id, function (order) {
      $("#order-modal-title").text("Order #" + order.id + " – " + Utils.date(order.order_date));
      $("#order-modal-products").html(
        order.products
          .map(
            (p) => `
          <tr>
            <td>${Utils.escape(p.product_name)}</td>
            <td>${p.quantity}</td>
            <td>${Utils.money(p.unit_price)}</td>
            <td>${Utils.money(p.unit_price * p.quantity)}</td>
          </tr>`,
          )
          .join(""),
      );
      $("#order-modal-total").text("Total: " + Utils.money(order.total_amount));
      bootstrap.Modal.getOrCreateInstance(document.getElementById("order-modal")).show();
    });
  },
};
