const cartState = {
  products: [],
};

const DEFAULT_STOCK_LIMIT = 10;

function setStockMessage(message = "") {
  const stockMessage = document.getElementById("stockMessage");
  if (!stockMessage) return;
  stockMessage.textContent = message;
}

function renderCartTable() {
  const tbody = document.querySelector("#productTable tbody");
  if (!tbody) return;

  if (!Array.isArray(cartState.products) || cartState.products.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4">Cart is empty.</td>
      </tr>
    `;
    return;
  }

  const rows = cartState.products
    .map((product = {}, index) => {
      const quantity = Number(product.quantity) || 0;
      const price = Number(product.price) || 0;
      const stock = Number.isFinite(product.stock) ? product.stock : 0;
      const totalPrice = quantity * price;
      return `
        <tr id="product-${index}">
          <td>${product.name ?? "Unnamed product"}</td>
          <td>
            <div class="quantity-controls">
              <button
                type="button"
                class="qty-btn decrease"
                data-qty-change="down"
                data-index="${index}"
                aria-label="Decrease quantity"
              >&minus;</button>
              <span id="quantity-display-${index}" class="quantity-value">${quantity}</span>
              <button
                type="button"
                class="qty-btn increase"
                data-qty-change="up"
                data-index="${index}"
                aria-label="Increase quantity"
              >+</button>
            </div>
          </td>
          <td>${stock}</td>
          <td>${price}$</td>
          <td id="total-price-${index}">${totalPrice}$</td>
          <td>
            <button class="btn btn-sm btn-danger btn-sm-custom" onclick="resetProduct(${index})">Reset</button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.innerHTML = rows;
}


async function loadCartProducts() {
  try {
    const res = await fetch("assets/cart.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

    const data = await res.json();
    cartState.products = Array.isArray(data)
      ? data.map((item = {}) => {
          const parsedStock = Number(item.stock);
          const stock = Number.isFinite(parsedStock) && parsedStock > 0 ? parsedStock : DEFAULT_STOCK_LIMIT;
          const parsedQuantity = Number(item.quantity);
          return {
            ...item,
            price: Number(item.price) || 0,
            quantity: Number.isFinite(parsedQuantity) ? Math.max(0, Math.min(stock, parsedQuantity)) : 0,
            stock,
          };
        })
      : [];
    renderCartTable();
  } catch (error) {
    console.error("Failed to load cart items:", error);
    const tbody = document.querySelector("#productTable tbody");
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-danger py-4">
            Unable to load cart data.<br/>
            <small>${error.message}</small>
          </td>
        </tr>
      `;
    }
  }
}


function adjustQuantity(index, delta) {
  if (!Number.isInteger(index) || !cartState.products[index]) return;

  const product = cartState.products[index];
  const currentQuantity = Number(product.quantity) || 0;
  const stock = Number.isFinite(product.stock) ? product.stock : 0;

  if (delta > 0 && currentQuantity >= stock) {
    const stockText = stock === 0 ? "This item is currently out of stock." : `Only ${stock} item${stock === 1 ? "" : "s"} available in stock.`;
    setStockMessage(stockText);
    return;
  }

  const nextQuantity = Math.max(0, Math.min(stock, currentQuantity + delta));
  if (nextQuantity === currentQuantity) return;

  product.quantity = nextQuantity;
  setStockMessage("");
  const paymentMessage = document.getElementById("paymentMessage");
  if (paymentMessage) {
    paymentMessage.textContent = "";
    paymentMessage.classList.remove("payment-message--visible");
  }
  renderCartTable();
  updateDisplayedTotalIfPresent();
}


function handleTotalCalculation() {
  const total = cartState.products.reduce((sum, product = {}) => {
    const quantity = Number(product.quantity) || 0;
    const price = Number(product.price) || 0;
    return sum + quantity * price;
  }, 0);

  const totalAmount = document.getElementById("totalAmount");

  const paymentMessage = document.getElementById("paymentMessage");
  if (paymentMessage) {
    if (total > 0) {
      paymentMessage.textContent = `Payment of $${total} processed successfully! You will receive an email with the details shortly.`;
      paymentMessage.classList.add("payment-message--visible");
    } else {
      paymentMessage.textContent =
        "Add items to your cart before proceeding to payment.";
      paymentMessage.classList.add("payment-message--visible");
    }
  }
}

function updateDisplayedTotalIfPresent() {
  const totalAmount = document.getElementById("totalAmount");
  if (!totalAmount || totalAmount.textContent.trim() === "") return;

  const updatedTotal = cartState.products.reduce((sum, item = {}) => {
    const qty = Number(item.quantity) || 0;
    const itemPrice = Number(item.price) || 0;
    return sum + qty * itemPrice;
  }, 0);

  totalAmount.textContent = `Total Amount: $${updatedTotal}`;
}

function resetProduct(index) {
  if (!cartState.products[index]) return;
  cartState.products[index].quantity = 0;
  setStockMessage("");
  const paymentMessage = document.getElementById("paymentMessage");
  if (paymentMessage) {
    paymentMessage.textContent = "";
    paymentMessage.classList.remove("payment-message--visible");
  }
  renderCartTable();
  updateDisplayedTotalIfPresent();
}


function initCartView() {
  const cartTable = document.getElementById("productTable");
  if (!cartTable || cartTable.dataset.cartInitialized === "true") return;

  cartTable.dataset.cartInitialized = "true";

  loadCartProducts();

  const totalButton = document.getElementById("calculateTotal");
  if (totalButton) {
    totalButton.addEventListener("click", handleTotalCalculation);
  }

  cartTable.addEventListener("click", (event) => {
    const control = event.target.closest("[data-qty-change]");
    if (!control) return;

    event.preventDefault();

    const index = Number.parseInt(control.dataset.index, 10);
    if (!Number.isInteger(index)) return;

    const delta = control.dataset.qtyChange === "up" ? 1 : -1;
    adjustQuantity(index, delta);
  });

  window.resetProduct = resetProduct;
}

const CartPage = {
  init: initCartView,
};
