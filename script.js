// Add real PKR prices in place of null. Photo file = assets/images/<id>.jpg
const PRODUCTS = [
 ["choco-bliss","Choco Bliss cake","Cakes","Chocolate drip cake topped with piped red roses and a butterfly."],
 ["red-velvet","Red velvet cake","Cakes","A Slice of Velvet: red crumb finish with white butterflies."],
 ["swirls-cake","Swirls of Happiness cake","Cakes","Creamy swirls, rich chocolate and a pink rose on top."],
 ["hearts-cake","Sweet Details cake","Cakes","Red bows and little hearts for special moments."],
 ["engagement-cake","Customized engagement cake","Cakes","Made to order for your special day."],
 ["new-year-cake","Customized New Year cake","Cakes","Personalise your New Year cake."],
 ["mithai","Assorted mithai","Sweets","A selection of traditional sweets. Ask which varieties are available."],
 ["sohan-halwa","Sohan halwa","Sweets","Sohan halwa topped with sliced almonds."],
 ["panjeeri","Panjeeri","Sweets","Traditional panjeeri."],
 ["samosa","Samosa","Bakery","Crisp, golden samosas."],
 ["bread","Bread","Bakery","Golden crusted bread."]
].map(([id,name,cat,desc]) => ({id,name,cat,desc,price:null}));
const CATS = ["All","Cakes","Sweets","Bakery"];
const $ = s => document.querySelector(s);
const find = id => PRODUCTS.find(p => p.id === id);
const money = n => n ? "PKR " + n.toLocaleString("en-PK") : "Price on WhatsApp";
const lineTotal = (id,q) => find(id).price && find(id).price * q;
const waURL = m => "https://wa.me/923101289700?text=" + encodeURIComponent(m);
const HELLO = "Hello Alwaan Sweets! I would like to place an order. Please share your menu and details.";
const clamp = v => Math.min(99, Math.max(1, parseInt(v) || 1));
const ART = {Cakes:"cake",Sweets:"sweets",Bakery:"bakery"};
const photo = (file, alt) => `<div class="photo" style="background-image:url(assets/images/art-${ART[find(file)?.cat] || "cake"}.svg)"><img src="assets/images/${file}.jpg" alt="${alt}" loading="lazy"></div>`;

let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem("alwaanCart")) || {};
  for (const id in saved) if (find(id)) cart[id] = clamp(saved[id]);
} catch {}

const total = () => {
  const e = Object.entries(cart);
  return e.every(([id]) => find(id).price) ? money(e.reduce((s,[id,q]) => s + lineTotal(id,q), 0)) : "to be confirmed on WhatsApp";
};
function save() {
  try { localStorage.setItem("alwaanCart", JSON.stringify(cart)); } catch {}
  renderCart();
}
function add(id, q = 1) { cart[id] = Math.min(99, (cart[id] || 0) + q); save(); }

const card = p => `<article class="card"><a href="#product/${p.id}">${photo(p.id,p.name)}</a><h3>${p.name}</h3>
<p>${money(p.price)}</p>
<button class="btn" data-add="${p.id}">Add to cart</button> <a class="btn line" href="#product/${p.id}">View details</a></article>`;

let filter = "All";
function renderShop() {
  const q = $("#search").value.trim().toLowerCase();
  const list = PRODUCTS.filter(p => (filter === "All" || p.cat === filter) && p.name.toLowerCase().includes(q));
  $("#products").innerHTML = list.map(card).join("") || "<p>No products match. Try another search or category.</p>";
  $("#filters").innerHTML = CATS.map(c => `<button data-cat="${c}" class="${c === filter ? "on" : ""}">${c}</button>`).join("");
}

function renderCart() {
  const entries = Object.entries(cart);
  $("#count").textContent = entries.reduce((s,[,q]) => s + q, 0);
  $("#items").innerHTML = entries.length ? entries.map(([id,q]) => `<div class="row"><span>${find(id).name}</span>
<input type="number" min="1" max="99" value="${q}" data-qty="${id}" aria-label="Quantity of ${find(id).name}">
<span>${money(lineTotal(id,q))}</span><button class="btn line" data-remove="${id}">Remove</button></div>`).join("")
    + `<h3>Total: ${total()}</h3><a class="btn" href="#checkout">Go to checkout</a>`
    : `<p>Your cart is empty.</p><a class="btn" href="#shop">Browse the shop</a>`;
  $("#summary").innerHTML = entries.map(([id,q]) => `<div class="row"><span>${find(id).name} × ${q}</span><span>${money(lineTotal(id,q))}</span></div>`).join("")
    + `<h3>Total: ${total()}</h3>`;
}

function route() {
  let [page, id] = location.hash.slice(1).split("/");
  if (!document.querySelector(`[data-page="${page}"]`)) page = "home";
  if (page === "shop") { filter = CATS.includes(id) ? id : "All"; renderShop(); }
  if (page === "product") {
    const p = find(id);
    if (!p) return location.replace("#shop");
    $("#detail").innerHTML = `<div class="two">${photo(p.id,p.name)}<div><h1>${p.name}</h1><p>${p.desc}</p>
<h3>${money(p.price)}</h3>
<label>Quantity <input class="qty" id="qty" type="number" min="1" max="99" value="1"></label><br>
<button class="btn" data-add="${p.id}">Add to cart</button> <button class="btn" data-buy="${p.id}">Buy now</button>
<button class="btn line" data-order="${p.id}">Order on WhatsApp</button></div></div>`;
  }
  document.querySelectorAll("[data-page]").forEach(s => s.classList.toggle("on", s.dataset.page === page));
  $("nav").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");
  $("#msg").textContent = "";
  scrollTo(0, 0);
}

document.addEventListener("click", e => {
  const t = e.target.closest("button, .wa");
  if (!t) return;
  const d = t.dataset, qty = $("#qty") ? clamp($("#qty").value) : 1;
  const onDetail = t.closest("#detail");
  if (t.id === "menu") t.setAttribute("aria-expanded", $("nav").classList.toggle("open"));
  if (d.cat) { const h = d.cat === "All" ? "#shop" : "#shop/" + d.cat; if (location.hash === h) route(); else location.hash = h; }
  if (d.add) { add(d.add, onDetail ? qty : 1); t.textContent = "Added to cart"; }
  if (d.remove) { delete cart[d.remove]; save(); }
  if (d.buy) { add(d.buy, qty); location.hash = "checkout"; }
  if (d.order) window.open(waURL(`Hello Alwaan Sweets! I would like to order ${qty} × ${find(d.order).name}. Please confirm the price.`), "_blank");
});
document.addEventListener("change", e => {
  const id = e.target.dataset.qty;
  if (id) { cart[id] = clamp(e.target.value); save(); }
});
$("#search").addEventListener("input", renderShop);
$("#contact").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target.elements;
  window.open(waURL(`Hello Alwaan Sweets! I am ${f.n.value}. ${f.m.value}`), "_blank");
});
$("#order").addEventListener("submit", e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return $("#msg").textContent = "Your cart is empty. Add a product first.";
  const f = e.target.elements;
  const lines = Object.entries(cart).map(([id,q]) => `${q} × ${find(id).name} = ${money(lineTotal(id,q))}`);
  window.open(waURL(`New order\n${lines.join("\n")}\nTotal: ${total()}\n\nName: ${f.name.value}\nPhone: ${f.phone.value}\nAddress: ${f.address.value}`), "_blank");
  $("#msg").textContent = "WhatsApp opened. Press Send there to place your order.";
});

$("#cats").innerHTML = CATS.slice(1).map(c => `<button data-cat="${c}">${c}</button>`).join("");
const show = (sel, test) => $(sel).innerHTML = PRODUCTS.filter(test).map(card).join("");
show("#cakes", p => p.cat === "Cakes");
show("#sweets", p => p.cat === "Sweets" || p.cat === "Bakery");
show("#featured", p => ["red-velvet","sohan-halwa","samosa"].includes(p.id));
show("#best", p => ["choco-bliss","mithai","panjeeri"].includes(p.id));
$("#gallery").innerHTML = [1,2,3,4].map(n => `<a href="https://www.instagram.com/alwaan.sweets/" target="_blank" rel="noopener">${photo("gallery-" + n, "Instagram gallery " + n)}</a>`).join("");
document.querySelectorAll("a.wa").forEach(a => { a.href = waURL(a.dataset.msg || HELLO); a.target = "_blank"; a.rel = "noopener"; });
// hide missing photos so the gold placeholder shows
document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
document.querySelectorAll(".hero img").forEach(i => { if (i.complete && !i.naturalWidth) i.remove(); });
addEventListener("hashchange", route);
renderShop(); renderCart(); route();
