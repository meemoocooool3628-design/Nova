/* ============================================================
   نوفا / NOVA — main.js
   سلة بسيطة بتتحفظ في المتصفح + إرسال الطلب على واتساب
   ============================================================ */

/* ---------- الإعدادات ---------- */
// رقم واتساب المتجر — غيّره هنا بس (كود الدولة من غير + أو أصفار)
const WA_NUMBER = "201000000000"; // TODO: رقم المتجر الحقيقي

/* ---------- المنتجات ---------- */
const PRODUCTS = [
  { id:"p1", name:"عود أسود",  en:"OUD ASWAD",   notes:"عود · جلد · بخور",              price:1350, img:"assets/p1.jpg" },
  { id:"p2", name:"مسك أبيض",  en:"MISK ABYAD",   notes:"مسك أبيض · قطن · إيريس",         price:950,  img:"assets/p2.jpg" },
  { id:"p3", name:"ورد طائف",  en:"WARD TA'IF",   notes:"ورد طائفي · زعفران · عنبر",      price:1250, img:"assets/p3.jpg" },
  { id:"p4", name:"صندل",      en:"SANDAL",       notes:"صندل · أرز · فيتيفر",            price:1050, img:"assets/p4.jpg" },
  { id:"p5", name:"عنبر",      en:"ANBAR",        notes:"عنبر · فانيليا · لابدانوم",      price:1150, img:"assets/p5.jpg" },
  { id:"p6", name:"برغموت",    en:"BERGAMOT",     notes:"برغموت · نيرولي · شاي أبيض",     price:890,  img:"assets/p6.jpg" }
];

const byId = id => PRODUCTS.find(p => p.id === id);
const money = n => n.toLocaleString("en-US") + " ج.م";

/* ---------- الشبكة ---------- */
const grid = document.getElementById("grid");
grid.innerHTML = PRODUCTS.map(p => `
  <article class="card reveal">
    <div class="card-media"><img src="${p.img}" alt="زجاجة ${p.name}" loading="lazy"></div>
    <div class="card-body">
      <div class="card-top">
        <h3>${p.name}</h3>
        <span class="en">${p.en}</span>
      </div>
      <p class="notes">${p.notes} &nbsp;·&nbsp; 50 مل</p>
      <div class="card-foot">
        <span class="price">${money(p.price)}</span>
        <button class="add" data-id="${p.id}">أضف للسلة</button>
      </div>
    </div>
  </article>
`).join("");

/* ---------- السلة ---------- */
const KEY = "nova-cart-v1";
let cart = {};
try { cart = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { cart = {}; }

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(cart).reduce((a, [id, q]) => a + byId(id).price * q, 0);

const cartCount  = document.getElementById("cartCount");
const drawer     = document.getElementById("drawer");
const backdrop   = document.getElementById("backdrop");
const drawerItems= document.getElementById("drawerItems");
const totalEl    = document.getElementById("total");
const orderBtn   = document.getElementById("orderBtn");
const waBtn      = document.getElementById("waBtn");

function paint(){
  const n = count();
  cartCount.textContent = n;
  cartCount.classList.toggle("on", n > 0);
  totalEl.textContent = money(total());

  if (!n){
    drawerItems.innerHTML = `<div class="empty">السلة فاضية.<br>اختار عطر من المجموعة وابدأ.</div>`;
  } else {
    drawerItems.innerHTML = Object.entries(cart).map(([id, q]) => {
      const p = byId(id);
      return `
        <div class="line-item">
          <img src="${p.img}" alt="">
          <div class="li-body">
            <span class="li-name">${p.name}</span>
            <span class="li-price">${money(p.price)} · 50 مل</span>
            <div class="li-row">
              <div class="qty">
                <button data-act="dec" data-id="${id}" aria-label="قلل">−</button>
                <span>${q}</span>
                <button data-act="inc" data-id="${id}" aria-label="زود">+</button>
              </div>
              <button class="li-remove" data-act="rm" data-id="${id}">شيل</button>
            </div>
          </div>
        </div>`;
    }).join("");
  }

  // لينك واتساب
  const lines = Object.entries(cart).map(([id, q]) => {
    const p = byId(id);
    return `• ${p.name} × ${q} — ${money(p.price * q)}`;
  });
  const msg = n
    ? `طلب جديد من موقع نوفا:\n${lines.join("\n")}\n\nالإجمالي: ${money(total())}\n\nالاسم:\nالعنوان:\n`
    : `مرحبا، عايز أستفسر عن عطور نوفا.`;
  const url = `https://wa.me/${01110982143}?text=${encodeURIComponent(msg)}`;
  orderBtn.setAttribute("href", url);
  waBtn.setAttribute("href", url);
  orderBtn.style.pointerEvents = n ? "auto" : "none";
  orderBtn.style.opacity = n ? "1" : ".5";
  save();
}

function add(id){
  cart[id] = (cart[id] || 0) + 1;
  paint();
}

/* ---------- أحداث ---------- */
grid.addEventListener("click", e => {
  const b = e.target.closest(".add");
  if (!b) return;
  add(b.dataset.id);
  const old = b.textContent;
  b.textContent = "اتضاف ✓";
  b.classList.add("done");
  setTimeout(() => { b.textContent = old; b.classList.remove("done"); }, 1200);
  openDrawer();
});

drawerItems.addEventListener("click", e => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const { act, id } = b.dataset;
  if (act === "inc") cart[id]++;
  if (act === "dec") { cart[id]--; if (cart[id] <= 0) delete cart[id]; }
  if (act === "rm") delete cart[id];
  paint();
});

function openDrawer(){
  backdrop.hidden = false;
  requestAnimationFrame(() => backdrop.classList.add("on"));
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeDrawer(){
  backdrop.classList.remove("on");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  setTimeout(() => { backdrop.hidden = true; }, 350);
}

document.getElementById("cartBtn").addEventListener("click", openDrawer);
document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

/* ---------- الهيدر ---------- */
const head = document.getElementById("head");
const onScroll = () => head.classList.toggle("is-stuck", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive:true });
onScroll();

/* ---------- ظهور تدريجي ---------- */
const reveals = [...document.querySelectorAll(".reveal")];
if ("IntersectionObserver" in window){
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold:.12, rootMargin:"0px 0px -40px 0px" });
  reveals.forEach(el => {
    // اللي ظاهر في الشاشة أصلاً يظهر فورًا
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
    io.observe(el);
  });
} else {
  reveals.forEach(el => el.classList.add("in"));
}

/* ---------- السنة ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

paint();
