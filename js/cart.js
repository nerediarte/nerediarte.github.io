(function () {
  const STORAGE_KEY = "nerediarte_cart";

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function formatPrice(price) {
    return Number(price || 0).toFixed(2).replace(".", ",");
  }

  function cartMarkup() {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "cart-toggle";
    button.className = "cart-toggle";
    button.setAttribute("aria-label", "Abrir carrito");
    button.setAttribute("title", "Abrir carrito");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = '<i class="fa fa-shopping-cart" aria-hidden="true"></i><span>Carrito</span><b id="cart-count">0</b>';

    const overlay = document.createElement("div");
    overlay.id = "cart-overlay";
    overlay.className = "cart-overlay";

    const drawer = document.createElement("aside");
    drawer.id = "cart-drawer";
    drawer.className = "cart-drawer";
    drawer.setAttribute("aria-label", "Carrito de la compra");
    drawer.innerHTML =
      '<div class="cart-header"><h2>Tu carrito</h2><button type="button" id="cart-close" class="cart-close" aria-label="Ocultar carrito" title="Ocultar carrito"><span aria-hidden="true">&times;</span></button></div>' +
      '<div id="cart-items" class="cart-items"></div>' +
      '<div class="cart-footer"><div class="cart-total"><span>Total</span><strong id="cart-total">0,00 EUR</strong></div><button type="button" id="cart-checkout" class="cart-checkout">Ver pedido</button></div>';

    const brandLink = Array.from(document.querySelectorAll("#navbarNav .navbar-nav a"))
      .find((link) => link.textContent.trim().toLowerCase().includes("nerediarte"));
    if (brandLink && brandLink.parentElement) {
      const navItem = document.createElement("li");
      navItem.className = "nav-item cart-nav-item";
      navItem.appendChild(button);
      brandLink.parentElement.insertAdjacentElement("afterend", navItem);
    } else {
      document.body.appendChild(button);
    }
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);
  }

  function openCart() {
    document.getElementById("cart-drawer").classList.add("open");
    document.getElementById("cart-overlay").classList.add("open");
    document.getElementById("cart-toggle").setAttribute("aria-expanded", "true");
  }

  function closeCart() {
    document.getElementById("cart-drawer").classList.remove("open");
    document.getElementById("cart-overlay").classList.remove("open");
    document.getElementById("cart-toggle").setAttribute("aria-expanded", "false");
  }

  function removeItem(id) {
    saveCart(getCart().filter((item) => item.id !== id));
    renderCart();
  }

  function changeQuantity(id, change) {
    const items = getCart();
    const item = items.find((cartItem) => cartItem.id === id);
    if (!item) return;

    item.quantity = Math.max(1, (Number(item.quantity) || 1) + change);
    saveCart(items);
    renderCart();
  }

  function renderCart() {
    const items = getCart();
    const itemContainer = document.getElementById("cart-items");
    itemContainer.textContent = "";

    let total = 0;
    let count = 0;

    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "Tu carrito está vacío.";
      itemContainer.appendChild(empty);
    } else {
      items.forEach((item) => {
        const quantity = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;
        total += price * quantity;
        count += quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        if (item.image) {
          const image = document.createElement("img");
          image.src = item.image;
          image.alt = "";
          row.appendChild(image);
        }

        const details = document.createElement("div");
        details.className = "cart-item-details";
        const title = document.createElement("strong");
        title.textContent = item.title;
        const meta = document.createElement("span");
        meta.textContent = quantity + " x " + formatPrice(price) + " EUR";
        details.appendChild(title);
        details.appendChild(meta);

        const quantityControl = document.createElement("div");
        quantityControl.className = "cart-quantity";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "-";
        minus.setAttribute("aria-label", "Reducir cantidad de " + item.title);
        minus.addEventListener("click", () => changeQuantity(item.id, -1));

        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.min = "1";
        quantityInput.value = String(quantity);
        quantityInput.setAttribute("aria-label", "Cantidad de " + item.title);
        quantityInput.addEventListener("change", function () {
          const nextQuantity = Math.max(1, parseInt(quantityInput.value, 10) || 1);
          const items = getCart();
          const cartItem = items.find((entry) => entry.id === item.id);
          if (!cartItem) return;
          cartItem.quantity = nextQuantity;
          saveCart(items);
          renderCart();
        });

        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Aumentar cantidad de " + item.title);
        plus.addEventListener("click", () => changeQuantity(item.id, 1));

        quantityControl.appendChild(minus);
        quantityControl.appendChild(quantityInput);
        quantityControl.appendChild(plus);
        details.appendChild(quantityControl);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "cart-remove";
        remove.textContent = "Eliminar";
        remove.setAttribute("aria-label", "Eliminar " + item.title);
        remove.addEventListener("click", () => removeItem(item.id));

        row.appendChild(details);
        row.appendChild(remove);
        itemContainer.appendChild(row);
      });
    }

    document.getElementById("cart-count").textContent = String(count);
    document.getElementById("cart-total").textContent = formatPrice(total) + " EUR";
  }

  function addItem(item) {
    const items = getCart();
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const existing = items.find((cartItem) => cartItem.id === item.id);

    if (existing) {
      existing.quantity = (Number(existing.quantity) || 1) + quantity;
    } else {
      items.push({
        id: item.id,
        title: item.title,
        price: Number(item.price) || 0,
        quantity: quantity,
        image: item.image || "",
        url: item.url || ""
      });
    }

    saveCart(items);
    renderCart();
    openCart();
  }

  window.NerediarteCart = {
    add: addItem,
    open: openCart,
    close: closeCart,
    get: getCart,
    clear: function () {
      saveCart([]);
      renderCart();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    cartMarkup();
    renderCart();

    document.getElementById("cart-toggle").addEventListener("click", function () {
      if (window.matchMedia("(max-width: 480px)").matches) {
        window.location.href = "pedidoPr.html?carrito=1";
        return;
      }
      openCart();
    });
    document.getElementById("cart-close").addEventListener("click", closeCart);
    document.getElementById("cart-overlay").addEventListener("click", closeCart);

    document.getElementById("cart-checkout").addEventListener("click", function () {
      const items = getCart();
      if (items.length === 0) return;
      window.location.href = "pedidoPr.html?carrito=1";
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCart();
    });
  });
})();
