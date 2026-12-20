const Cart = {
  key: function () {
    const user = Auth.getUser();
    return "gymclub_cart_" + (user ? user.id : "guest");
  },

  items: function () {
    try {
      return JSON.parse(localStorage.getItem(Cart.key())) || {};
    } catch (e) {
      return {};
    }
  },

  save: function (items) {
    localStorage.setItem(Cart.key(), JSON.stringify(items));
    Cart.updateBadge();
  },

  add: function (productId, quantity) {
    const items = Cart.items();
    items[productId] = (items[productId] || 0) + quantity;
    Cart.save(items);
  },

  set: function (productId, quantity) {
    const items = Cart.items();
    if (quantity > 0) {
      items[productId] = quantity;
    } else {
      delete items[productId];
    }
    Cart.save(items);
  },

  clear: function () {
    localStorage.removeItem(Cart.key());
    Cart.updateBadge();
  },

  count: function () {
    return Object.values(Cart.items()).reduce((sum, quantity) => sum + quantity, 0);
  },

  updateBadge: function () {
    const count = Cart.count();
    $("#cart-count").text(count).toggleClass("d-none", count === 0);
  },
};
