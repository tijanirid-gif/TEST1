const PRODUCTS = [
  { id: "rml-01", name: "Golden Bracelet", price: 249, emoji: "✨", desc: "Bracelet stylish b touch dahbi." },
  { id: "rml-02", name: "Perfume 50ml", price: 199, emoji: "🌸", desc: "Ri7a n9iya w katb9a mzyana." },
  { id: "rml-03", name: "Watch Classic", price: 399, emoji: "⌚", desc: "Sa3a classy pro look." },
  { id: "rml-04", name: "Sunglasses", price: 159, emoji: "🕶️", desc: "Protection + style." },
  { id: "rml-05", name: "Leather Wallet", price: 129, emoji: "👛", desc: "Portefeuille mratab w qwi." },
  { id: "rml-06", name: "Gift Box", price: 89, emoji: "🎁", desc: "Box pro l cadeau." }
];

const $ = (s) => document.querySelector(s);

const grid = $("#grid");
const cartDrawer = $("#cartDrawer");
const backdrop = $("#backdrop");
const cartItems = $("#cartItems");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");
const yearEl = $("#year");

const searchInput = $("#searchInput");
const sortSelect = $("#sortSelect");

const STORAGE_KEY = "rimal_cart_v1";

function loadCart(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}
function saveCart(cart){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function cartQty(cart){
  return Object.values(cart).reduce((a,b)=>a+b,0);
}
function cartSum(cart){
  return Object.entries(cart).reduce((sum,[id,qty])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    return sum + (p ? p.price*qty : 0);
  },0);
}

function formatDH(n){
  return `${n.toFixed(0)} DH`;
}

function renderProducts(){
  const q = (searchInput.value || "").trim().toLowerCase();
  const sort = sortSelect.value;

  let list = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
  );

  if(sort === "price_asc") list.sort((a,b)=>a.price-b.price);
  if(sort === "price_desc") list.sort((a,b)=>b.price-a.price);
  if(sort === "name_asc") list.sort((a,b)=>a.name.localeCompare(b.name));

  grid.innerHTML = list.map(p => `
    <article class="card">
      <div class="thumb">${p.emoji}</div>
      <div class="card-body">
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.desc}</p>
        <div class="card-row">
          <div class="price">${formatDH(p.price)}</div>
          <button class="btn primary" data-add="${p.id}">Add to cart</button>
        </div>
        <div class="small">ID: ${p.id}</div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      addToCart(btn.getAttribute("data-add"));
      openCart();
    });
  });
}

function addToCart(productId){
  const cart = loadCart();
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart(cart);
  renderCart();
}

function decFromCart(productId){
  const cart = loadCart();
  cart[productId] = (cart[productId] || 0) - 1;
  if(cart[productId] <= 0) delete cart[productId];
  saveCart(cart);
  renderCart();
}

function removeFromCart(productId){
  const cart = loadCart();
  delete cart[productId];
  saveCart(cart);
  renderCart();
}

function renderCart(){
  const cart = loadCart();
  cartCount.textContent = String(cartQty(cart));
  cartTotal.textContent = formatDH(cartSum(cart));

  const entries = Object.entries(cart);
  if(entries.length === 0){
    cartItems.innerHTML = `<div class="small">Cart khawi. ZID chi product 😉</div>`;
    return;
  }

  cartItems.innerHTML = entries.map(([id,qty])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    if(!p) return "";
    return `
      <div class="cart-item">
        <div class="cart-left">
          <div class="cart-emoji">${p.emoji}</div>
          <div>
            <div class="cart-name">${p.name}</div>
            <div class="cart-meta">${formatDH(p.price)} • Qty: ${qty}</div>
          </div>
        </div>

        <div class="qty">
          <button data-dec="${id}">-</button>
          <button data-inc="${id}">+</button>
          <button data-rm="${id}">🗑️</button>
        </div>
      </div>
    `;
  }).join("");

  cartItems.querySelectorAll("[data-inc]").forEach(b=>{
    b.addEventListener("click", ()=> addToCart(b.getAttribute("data-inc")));
  });
  cartItems.querySelectorAll("[data-dec]").forEach(b=>{
    b.addEventListener("click", ()=> decFromCart(b.getAttribute("data-dec")));
  });
  cartItems.querySelectorAll("[data-rm]").forEach(b=>{
    b.addEventListener("click", ()=> removeFromCart(b.getAttribute("data-rm")));
  });
}

function openCart(){
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden","false");
  backdrop.hidden = false;
}
function closeCart(){
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden","true");
  backdrop.hidden = true;
}

$("#openCartBtn").addEventListener("click", openCart);
$("#closeCartBtn").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

$("#clearCartBtn").addEventListener("click", ()=>{
  localStorage.removeItem(STORAGE_KEY);
  renderCart();
});

$("#checkoutBtn").addEventListener("click", ()=>{
  const cart = loadCart();
  const entries = Object.entries(cart);
  if(entries.length === 0){
    alert("Cart khawi.");
    return;
  }

  const wa = ($("#waNumber").value || "").replace(/\D/g,"");
  if(!wa){
    alert("Dkhl WhatsApp number (b format international).");
    return;
  }

  const note = ($("#note").value || "").trim();

  const lines = [];
  lines.push("Salam, bghit ndir order men RIMAL:");
  lines.push("");
  entries.forEach(([id,qty])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    if(p) lines.push(`- ${p.name} x${qty} = ${formatDH(p.price*qty)}`);
  });
  lines.push("");
  lines.push(`Total: ${formatDH(cartSum(cart))}`);
  if(note) lines.push(`Note/Address: ${note}`);

  const text = encodeURIComponent(lines.join("\n"));
  const url = `https://wa.me/${wa}?text=${text}`;
  window.open(url, "_blank");
});

$("#copyLinkBtn").addEventListener("click", async ()=>{
  try{
    await navigator.clipboard.writeText(window.location.href);
    alert("Link copied ✅");
  }catch{
    alert("Ma9drtch ncopy. Copy manual men address bar.");
  }
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

yearEl.textContent = new Date().getFullYear();

renderProducts();
renderCart();