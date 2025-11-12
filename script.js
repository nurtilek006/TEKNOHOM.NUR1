// === Demo-ready shop with admin (localStorage) ===

// helpers
const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);
const toast = (msg) => {
  const t = qs('#toast');
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(()=> t.classList.add('hidden'), 2000);
};

// initial elements
const shopSection = qs('#shopSection');
const adminSection = qs('#adminSection');
const btnShop = qs('#btnShop');
const btnAdmin = qs('#btnAdmin');
const productList = qs('#productList');
const adminList = qs('#adminList');
const productForm = qs('#productForm');
const emptyNote = qs('#emptyNote');
const cartCount = qs('#cartCount');
const clearAll = qs('#clearAll');
const yearEl = qs('#year');
yearEl.textContent = new Date().getFullYear();

// navigation
btnShop.addEventListener('click', ()=> {
  btnShop.classList.add('active'); btnAdmin.classList.remove('active');
  shopSection.classList.remove('hidden'); adminSection.classList.add('hidden');
});
btnAdmin.addEventListener('click', ()=> {
  btnAdmin.classList.add('active'); btnShop.classList.remove('active');
  adminSection.classList.remove('hidden'); shopSection.classList.add('hidden');
});

// storage keys
const KEY_PRODUCTS = 'nurtilek_products_v1';
const KEY_CART = 'nurtilek_cart_v1';

// sample default products
const SAMPLE = [
  {name:'Gold Whey 1kg', price:2500, img:'https://i.imgur.com/2jv1M9h.jpg'},
  {name:'Креатин Monohydrate', price:1800, img:'https://i.imgur.com/mfTXxYM.jpg'},
  {name:'Гейнер Mass Up', price:3000, img:'https://i.imgur.com/WX5D4Mb.jpg'}
];

// load products from localStorage or initialize
let products = JSON.parse(localStorage.getItem(KEY_PRODUCTS) || 'null');
if(!products){
  products = SAMPLE.slice();
  localStorage.setItem(KEY_PRODUCTS, JSON.stringify(products));
}

// cart
let cart = JSON.parse(localStorage.getItem(KEY_CART) || '[]');
cartCount.textContent = cart.length;

// render functions
function renderProducts(){
  productList.innerHTML = '';
  if(!products.length){
    emptyNote.style.display = 'block';
  } else {
    emptyNote.style.display = 'none';
  }
  products.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'card product';
    el.innerHTML = `
      <img src="${p.img || 'https://via.placeholder.com/400x300?text=No+Image'}" alt="${escapeHtml(p.name)}" />
      <div class="body">
        <h3>${escapeHtml(p.name)}</h3>
        <p class="small-meta">Товардын кыска сүрөттөлүшү жок</p>
        <div class="price">₸ ${numberWithCommas(p.price)}</div>
        <div class="p-footer">
          <button class="btn btn-primary buy" data-id="${i}">Сатып алуу</button>
          <button class="btn btn-outline view" data-id="${i}">Көбүрөөк</button>
        </div>
      </div>
    `;
    productList.appendChild(el);
  });
  // attach buy listeners
  qsa('.buy').forEach(b => b.addEventListener('click', (e) => {
    const id = +e.currentTarget.dataset.id;
    addToCart(id);
  }));
  qsa('.view').forEach(b => b.addEventListener('click', (e)=>{
    const id = +e.currentTarget.dataset.id;
    toast(${products[id].name} — Баасы: ${products[id].price} сом);
  }));
}

function renderAdminList(){
  adminList.innerHTML = '';
  products.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'card admin-card';
    el.innerHTML = `
      <img src="${p.img || 'https://via.placeholder.com/120'}" alt="${escapeHtml(p.name)}" />
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            <div class="small-meta">₸ ${numberWithCommas(p.price)}</div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-outline edit" data-id="${i}">Edit</button>
            <button class="btn btn-danger del" data-id="${i}">Delete</button>
          </div>
        </div>
      </div>
    `;
    adminList.appendChild(el);
  });

  qsa('.del').forEach(b => b.addEventListener('click', (e) => {
    const id = +e.currentTarget.dataset.id;
    if(confirm('${products[id].name}' өчүрүлсүнбү?)){
      products.splice(id,1);
      saveProducts();
      renderProducts();
      renderAdminList();
      toast('Товар өчүрүлдү');
    }
  }));

  qsa('.edit').forEach(b => b.addEventListener('click', (e) =>{
    const id = +e.currentTarget.dataset.id;
    const p = products[id];
    const newName = prompt('Жаңы ат (бош калтырса өзгөрбөө):', p.name);
    if(newName === null) return;
    const newPrice = prompt('Жаңы баа (сом):', p.price);
    if(newPrice === null) return;
    const newImg = prompt('Жаңы сүрөт URL (бош калтырса өзгөрбөйт):', p.img);
    if(newName.trim() !== '') p.name = newName.trim();
    const pr = parseFloat(newPrice);
    if(!isNaN(pr)) p.price = pr;
    if(newImg && newImg.trim() !== '') p.img = newImg.trim();
    saveProducts();
    renderProducts();
    renderAdminList();
    toast('Товар жаңыртылды');
  }));
}

// util helpers
function saveProducts(){
  localStorage.setItem(KEY_PRODUCTS, JSON.stringify(products));
}
function numberWithCommas(x){
  return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function escapeHtml(txt){
  return String(txt)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// add to cart
function addToCart(id){
  cart.push(products[id]);
  localStorage.setItem(KEY_CART, JSON.stringify(cart));
  cartCount.textContent = cart.length;
  toast('Себетке кошулду 🎉');
}

// form add product
productForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = qs('#productName').value.trim();
  const price = parseFloat(qs('#productPrice').value);
  let img = qs('#productImg').value.trim();
  if(!img) img = 'https://via.placeholder.com/400x300?text=Product';
  if(!name || isNaN(price)){
    toast('Маалымат толук эмес');
    return;
  }
  products.unshift({name, price, img});
  saveProducts();
  renderProducts();
  renderAdminList();
  productForm.reset();
  toast('Товар кошулду ✅');
});

// clear all
clearAll.addEventListener('click', ()=> {
  if(!confirm('Бардык товарларды өчүрсүн беле?')) return;
  products = [];
  saveProducts();
  renderProducts();
  renderAdminList();
  toast('Бардыгы өчүрүлдү');
});

// initial render
renderProducts();
renderAdminList();
cartCount.textContent = cart.length;

// expose for console (optional)
window._NurtilekShop = { products, saveProducts };

// end of script
