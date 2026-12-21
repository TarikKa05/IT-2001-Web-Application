const AdminPage = {
  data: { products: [], categories: [], links: [], users: [], orders: [] },
  formFields: [],
  formSubmit: null,
  orderId: null,

  init: function () {
    Utils.moveModalsToBody(["admin-form-modal", "admin-order-modal"]);
    AdminPage.loadAll();

    $("#add-product").off("click").on("click", () => AdminPage.openProductForm(null));
    $("#add-category").off("click").on("click", () => AdminPage.openCategoryForm(null));
    $("#add-link").off("click").on("click", () => AdminPage.openLinkForm(null));
    $("#add-user").off("click").on("click", () => AdminPage.openUserForm(null));
    $("#add-order").off("click").on("click", () => AdminPage.openNewOrderForm());

    AdminPage.bindTable("#products-table", AdminPage.openProductForm, "products", "Product");
    AdminPage.bindTable("#categories-table", AdminPage.openCategoryForm, "categories", "Category");
    AdminPage.bindTable("#links-table", AdminPage.openLinkForm, "product-categories", "Product category");
    AdminPage.bindTable("#users-table", AdminPage.openUserForm, "users", "User");
    AdminPage.bindTable("#admin-orders-table", AdminPage.openOrder, "orders", "Order");

    $("#admin-form")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        Utils.hideError("#admin-form-error");
        AdminPage.formSubmit(AdminPage.collectForm());
      });

    $("#admin-order-form")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        AdminPage.saveOrder();
      });

    $("#admin-line-form")
      .off("submit")
      .on("submit", function (event) {
        event.preventDefault();
        AdminPage.addLine();
      });

    $("#admin-order-lines")
      .off("click")
      .on("click", ".btn-line-save", function () {
        AdminPage.updateLine($(this).data("id"));
      })
      .on("click", ".btn-line-delete", function () {
        AdminPage.deleteLine($(this).data("id"));
      });
  },

  bindTable: function (selector, openForm, url, name) {
    $(selector)
      .off("click")
      .on("click", ".btn-edit", function () {
        openForm($(this).data("id"));
      })
      .on("click", ".btn-delete", function () {
        AdminPage.remove(url, $(this).data("id"), name);
      });
  },

  loadAll: function () {
    RestClient.get("products", function (products) {
      AdminPage.data.products = products;
      AdminPage.renderProducts();
      AdminPage.renderLinks();
      $("#stat-products").text(products.length);
    });
    RestClient.get("categories", function (categories) {
      AdminPage.data.categories = categories;
      AdminPage.renderCategories();
      AdminPage.renderLinks();
    });
    RestClient.get("product-categories", function (links) {
      AdminPage.data.links = links;
      AdminPage.renderLinks();
    });
    RestClient.get("users", function (users) {
      AdminPage.data.users = users;
      AdminPage.renderUsers();
      AdminPage.renderOrders();
      $("#stat-users").text(users.length);
    });
    RestClient.get("orders", function (orders) {
      AdminPage.data.orders = orders;
      AdminPage.renderOrders();
      const revenue = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
      $("#stat-orders-all").text(orders.length);
      $("#stat-revenue").text(Utils.money(revenue));
    });
    RestClient.get("categories/stats", function (stats) {
      $("#stats-table tbody").html(
        stats.map((s) => `<tr><td>${Utils.escape(s.category)}</td><td>${s.total}</td></tr>`).join(""),
      );
    });
  },

  actions: function (id) {
    return `
      <button type="button" class="btn btn-sm btn-primary btn-edit" data-id="${id}">Edit</button>
      <button type="button" class="btn btn-sm btn-danger btn-delete" data-id="${id}">Delete</button>`;
  },

  find: function (list, id) {
    return AdminPage.data[list].find((item) => Number(item.id) === Number(id));
  },

  renderProducts: function () {
    $("#products-table tbody").html(
      AdminPage.data.products
        .map(
          (p) => `
        <tr>
          <td>${p.id}</td>
          <td>${Utils.escape(p.name)}</td>
          <td>${Utils.money(p.price)}</td>
          <td>${p.stock_quantity}</td>
          <td>${AdminPage.actions(p.id)}</td>
        </tr>`,
        )
        .join(""),
    );
  },

  renderCategories: function () {
    $("#categories-table tbody").html(
      AdminPage.data.categories
        .map(
          (c) => `
        <tr>
          <td>${c.id}</td>
          <td>${Utils.escape(c.name)}</td>
          <td>${Utils.escape(c.description)}</td>
          <td>${AdminPage.actions(c.id)}</td>
        </tr>`,
        )
        .join(""),
    );
  },

  renderLinks: function () {
    $("#links-table tbody").html(
      AdminPage.data.links
        .map((link) => {
          const product = AdminPage.find("products", link.product_id);
          const category = AdminPage.find("categories", link.category_id);
          return `
        <tr>
          <td>${link.id}</td>
          <td>${Utils.escape(product ? product.name : "#" + link.product_id)}</td>
          <td>${Utils.escape(category ? category.name : "#" + link.category_id)}</td>
          <td>${AdminPage.actions(link.id)}</td>
        </tr>`;
        })
        .join(""),
    );
  },

  renderUsers: function () {
    $("#users-table tbody").html(
      AdminPage.data.users
        .map(
          (u) => `
        <tr>
          <td>${u.id}</td>
          <td>${Utils.escape(u.name)}</td>
          <td>${Utils.escape(u.username)}</td>
          <td>${Utils.escape(u.email)}</td>
          <td>${Utils.escape(u.phone_number)}</td>
          <td>${Utils.escape(u.role)}</td>
          <td><button type="button" class="btn btn-sm btn-danger btn-delete" data-id="${u.id}">Delete</button></td>
        </tr>`,
        )
        .join(""),
    );
  },

  renderOrders: function () {
    $("#admin-orders-table tbody").html(
      AdminPage.data.orders
        .map((o) => {
          const user = AdminPage.find("users", o.user_id);
          return `
        <tr>
          <td>${o.id}</td>
          <td>${Utils.escape(user ? user.email : "#" + o.user_id)}</td>
          <td>${Utils.date(o.order_date)}</td>
          <td>${Utils.money(o.total_amount)}</td>
          <td>${AdminPage.actions(o.id)}</td>
        </tr>`;
        })
        .join(""),
    );
  },

  options: function (list, labelField, selected) {
    return AdminPage.data[list]
      .map(
        (item) =>
          `<option value="${item.id}" ${Number(item.id) === Number(selected) ? "selected" : ""}>${Utils.escape(item[labelField])}</option>`,
      )
      .join("");
  },

  openForm: function (title, fields, values, onSubmit) {
    AdminPage.formFields = fields;
    AdminPage.formSubmit = onSubmit;
    Utils.hideError("#admin-form-error");
    $("#admin-form-title").text(title);

    $("#admin-form-fields").html(
      fields
        .map((f) => {
          const id = "admin-field-" + f.name;
          const value = values[f.name] ?? "";
          let input;
          if (f.type === "select") {
            input = `<select class="form-select" id="${id}" name="${f.name}">${f.options}</select>`;
          } else if (f.type === "textarea") {
            input = `<textarea class="form-control" id="${id}" name="${f.name}" rows="3">${Utils.escape(value)}</textarea>`;
          } else if (f.type === "checkbox") {
            input = `<div class="form-check"><input class="form-check-input" type="checkbox" id="${id}" name="${f.name}" ${Number(value) === 1 || value === true ? "checked" : ""} /></div>`;
          } else {
            input = `<input class="form-control" type="${f.type}" id="${id}" name="${f.name}" value="${Utils.escape(value)}" ${f.step ? 'step="' + f.step + '"' : ""} />`;
          }
          const help = f.help ? `<div class="form-text">${f.help}</div>` : "";
          return `<div class="mb-3"><label class="form-label" for="${id}">${f.label}</label>${input}${help}</div>`;
        })
        .join(""),
    );

    bootstrap.Modal.getOrCreateInstance(document.getElementById("admin-form-modal")).show();
  },

  collectForm: function () {
    const data = {};
    AdminPage.formFields.forEach(function (f) {
      const input = $("#admin-field-" + f.name);
      if (f.type === "checkbox") {
        data[f.name] = input.is(":checked");
      } else {
        data[f.name] = String(input.val() ?? "").trim();
      }
    });
    if (data.password === "") {
      delete data.password;
    }
    return data;
  },

  save: function (url, id, data, message) {
    const done = function () {
      toastr.success(message);
      bootstrap.Modal.getOrCreateInstance(document.getElementById("admin-form-modal")).hide();
      AdminPage.loadAll();
    };
    const failed = function (error) {
      Utils.showError("#admin-form-error", error);
    };
    if (id) {
      RestClient.put(url + "/" + id, data, done, failed);
    } else {
      RestClient.post(url, data, done, failed);
    }
  },

  remove: function (url, id, name) {
    if (!confirm("Delete " + name.toLowerCase() + " #" + id + "?")) return;
    RestClient.delete(url + "/" + id, function () {
      toastr.success(name + " deleted.");
      AdminPage.loadAll();
    });
  },

  openProductForm: function (id) {
    const product = id ? AdminPage.find("products", id) : {};
    AdminPage.openForm(
      id ? "Edit product #" + id : "Add product",
      [
        { name: "name", label: "Name", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "price", label: "Price ($)", type: "number", step: "0.01" },
        { name: "stock_quantity", label: "Stock", type: "number", step: "1" },
      ],
      product,
      (data) => AdminPage.save("products", id, data, id ? "Product saved." : "Product added."),
    );
  },

  openCategoryForm: function (id) {
    const category = id ? AdminPage.find("categories", id) : {};
    AdminPage.openForm(
      id ? "Edit category #" + id : "Add category",
      [
        { name: "name", label: "Name", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
      ],
      category,
      (data) => AdminPage.save("categories", id, data, id ? "Category saved." : "Category added."),
    );
  },

  openLinkForm: function (id) {
    const link = id ? AdminPage.find("links", id) : {};
    AdminPage.openForm(
      id ? "Edit product category #" + id : "Put a product into a category",
      [
        { name: "product_id", label: "Product", type: "select", options: AdminPage.options("products", "name", link.product_id) },
        { name: "category_id", label: "Category", type: "select", options: AdminPage.options("categories", "name", link.category_id) },
      ],
      link,
      (data) => AdminPage.save("product-categories", id, data, id ? "Product category saved." : "Product added to the category."),
    );
  },

  openUserForm: function () {
    const roles = [Constants.CUSTOMER_ROLE, Constants.ADMIN_ROLE]
      .map((r) => `<option value="${r}">${r}</option>`)
      .join("");
    AdminPage.openForm(
      "Add user",
      [
        { name: "name", label: "Name", type: "text" },
        { name: "username", label: "Username", type: "text" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Password", type: "password", help: "At least 8 characters, including a letter and a number." },
        { name: "phone_number", label: "Phone Number", type: "text" },
        { name: "date_of_birth", label: "Date of Birth", type: "date" },
        { name: "role", label: "Role", type: "select", options: roles },
      ],
      {},
      (data) => AdminPage.save("users", null, data, "User added."),
    );
  },

  openNewOrderForm: function () {
    AdminPage.openForm(
      "New order",
      [{ name: "user_id", label: "Customer", type: "select", options: AdminPage.options("users", "email", null) }],
      {},
      function (data) {
        RestClient.post(
          "orders",
          data,
          function (order) {
            toastr.success("Order #" + order.id + " created. Add its products.");
            bootstrap.Modal.getOrCreateInstance(document.getElementById("admin-form-modal")).hide();
            AdminPage.loadAll();
            AdminPage.openOrder(order.id);
          },
          (error) => Utils.showError("#admin-form-error", error),
        );
      },
    );
  },

  openOrder: function (id) {
    AdminPage.orderId = id;
    Utils.hideError("#admin-order-error");
    $("#admin-line-product").html(AdminPage.options("products", "name", null));
    $("#admin-line-quantity").val(1);
    AdminPage.loadOrder(function () {
      bootstrap.Modal.getOrCreateInstance(document.getElementById("admin-order-modal")).show();
    });
  },

  loadOrder: function (onLoaded) {
    RestClient.get("orders/" + AdminPage.orderId, function (order) {
      AdminPage.renderOrder(order);
      if (onLoaded) onLoaded();
    });
  },

  renderOrder: function (order) {
    $("#admin-order-title").text("Order #" + order.id);
    $("#admin-order-user").html(AdminPage.options("users", "email", order.user_id));
    $("#admin-order-date").val(String(order.order_date).replace(" ", "T"));

    $("#admin-order-lines tbody").html(
      order.products.length === 0
        ? '<tr><td colspan="5" class="text-center">No products yet.</td></tr>'
        : order.products
            .map(
              (line) => `
        <tr>
          <td>${Utils.escape(line.product_name)}</td>
          <td><input type="number" min="1" class="form-control form-control-sm" style="width: 80px" id="line-quantity-${line.id}" value="${line.quantity}" /></td>
          <td>${Utils.money(line.unit_price)}</td>
          <td>${Utils.money(line.unit_price * line.quantity)}</td>
          <td>
            <button type="button" class="btn btn-sm btn-primary btn-line-save" data-id="${line.id}">Save</button>
            <button type="button" class="btn btn-sm btn-danger btn-line-delete" data-id="${line.id}">Remove</button>
          </td>
        </tr>`,
            )
            .join(""),
    );
    $("#admin-order-total").text("Total: " + Utils.money(order.total_amount));
  },

  orderChanged: function (message) {
    toastr.success(message);
    Utils.hideError("#admin-order-error");
    AdminPage.loadOrder();
    AdminPage.loadAll();
  },

  orderFailed: function (message) {
    Utils.showError("#admin-order-error", message);
  },

  saveOrder: function () {
    let date = $("#admin-order-date").val().replace("T", " ");
    if (date.length === 16) date += ":00";
    RestClient.put(
      "orders/" + AdminPage.orderId,
      { user_id: $("#admin-order-user").val(), order_date: date },
      () => AdminPage.orderChanged("Order saved."),
      AdminPage.orderFailed,
    );
  },

  addLine: function () {
    RestClient.post(
      "order-products",
      {
        order_id: AdminPage.orderId,
        product_id: $("#admin-line-product").val(),
        quantity: $("#admin-line-quantity").val(),
      },
      () => AdminPage.orderChanged("Product added to the order."),
      AdminPage.orderFailed,
    );
  },

  updateLine: function (id) {
    RestClient.put(
      "order-products/" + id,
      { quantity: $("#line-quantity-" + id).val() },
      () => AdminPage.orderChanged("Quantity saved."),
      AdminPage.orderFailed,
    );
  },

  deleteLine: function (id) {
    RestClient.delete(
      "order-products/" + id,
      () => AdminPage.orderChanged("Product removed from the order."),
      AdminPage.orderFailed,
    );
  },
};
