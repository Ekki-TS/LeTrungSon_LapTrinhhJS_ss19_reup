const products = [
    {
        id: 1,
        name: "Tai nghe Bluetooth",
        price: 350000,
        image: "https://picsum.photos/200?1",
        description: "Âm thanh tốt, pin 20h",
    },
    {
        id: 2,
        name: "Chuột không dây",
        price: 150000,
        image: "https://picsum.photos/200?2",
        description: "Nhỏ gọn, tiện lợi",
    },
    {
        id: 3,
        name: "Bàn phím cơ",
        price: 800000,
        image: "https://picsum.photos/200?3",
        description: "Gõ sướng tay",
    },
];

const STORAGE_KEY = "cart_data";
let cart = [];

function formatPrice(price) {
    return price.toLocaleString("vi-VN") + " VNĐ";
}

function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function loadCart() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        cart = Array.isArray(data) ? data : [];
    } catch (error) {
        cart = [];
    }
}

function renderProducts() {
    const grid = document.getElementById("products-grid");
    const empty = document.getElementById("products-empty");
    const badge = document.getElementById("product-count-badge");

    badge.innerText = products.length + " sản phẩm";

    if (products.length === 0) {
        empty.classList.remove("hidden");
        grid.innerHTML = "";
        return;
    }

    empty.classList.add("hidden");

    grid.innerHTML = products
        .map(
            (p) => `
    <div class="card">
      <div class="card-img">
        ${p.image
                    ? `<img src="${p.image}" />`
                    : `<div class="img-placeholder">No Image</div>`
                }
      </div>
      <div class="card-body">
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description || ""}</p>
        <div class="card-footer">
          <span class="price">${formatPrice(p.price)}</span>
          <button class="btn btn-primary" onclick="addToCart(${p.id})">
            Thêm
          </button>
        </div>
      </div>
    </div>
  `
        )
        .join("");
}

function addToCart(id) {
    const item = cart.find((i) => i.id === id);

    if (item) {
        item.quantity += 1;
    } else {
        cart.push({ id, quantity: 1 });
    }

    saveCart();
    renderCart();
}

function renderCart() {
    const tbody = document.getElementById("cart-tbody");
    const empty = document.getElementById("cart-empty");

    if (cart.length === 0) {
        empty.classList.remove("hidden");
        tbody.innerHTML = "";
    } else {
        empty.classList.add("hidden");

        tbody.innerHTML = cart
            .map((c) => {
                const product = products.find((p) => p.id === c.id);
                const total = product.price * c.quantity;

                return `
        <tr>
          <td>${product.name}</td>
          <td class="right">${formatPrice(product.price)}</td>
          <td class="center">
            <div class="qty-controls">
              <button onclick="decrease(${c.id})">-</button>
              <span class="qty">${c.quantity}</span>
              <button onclick="increase(${c.id})">+</button>
            </div>
          </td>
          <td class="right">${formatPrice(total)}</td>
          <td class="center">
            <button class="btn btn-danger" onclick="removeItem(${c.id})">
              Xóa
            </button>
          </td>
        </tr>
      `;
            })
            .join("");
    }

    updateStats();
}

function increase(id) {
    const item = cart.find((i) => i.id === id);
    if (item) item.quantity++;

    saveCart();
    renderCart();
}

function decrease(id) {
    const item = cart.find((i) => i.id === id);

    if (item.quantity === 1) {
        removeItem(id);
        return;
    }

    item.quantity--;
    saveCart();
    renderCart();
}

function removeItem(id) {
    const product = products.find((p) => p.id === id);

    if (confirm(`Xóa ${product.name}?`)) {
        cart = cart.filter((i) => i.id !== id);

        saveCart();
        renderCart();
    }
}

document
    .getElementById("clear-cart-btn")
    .addEventListener("click", () => {
        if (confirm("Xóa toàn bộ giỏ hàng?")) {
            cart = [];
            saveCart();
            renderCart();
        }
    });

function updateStats() {
    const lines = cart.length;
    const qty = cart.reduce((sum, i) => sum + i.quantity, 0);
    const total = cart.reduce((sum, i) => {
        const p = products.find((p) => p.id === i.id);
        return sum + p.price * i.quantity;
    }, 0);

    document.getElementById("stat-lines").innerText = lines;
    document.getElementById("stat-qty").innerText = qty;
    document.getElementById("stat-total").innerText = formatPrice(total);

    document.getElementById("cart-lines-badge").innerText =
        lines + " dòng";
    document.getElementById("cart-qty-badge").innerText =
        qty + " món";
}

function init() {
    loadCart();
    renderProducts();
    renderCart();
}

init();