const foods = [
  {id:1,name:"Classic Cheese Burger",category:"Burgers",price:189,rating:"4.8",tag:"Bestseller",desc:"Juicy grilled patty, melted cheese and house sauce.",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=85"},
  {id:2,name:"Crispy Chicken Burger",category:"Burgers",price:219,rating:"4.7",tag:"Popular",desc:"Crunchy chicken, fresh lettuce and creamy mayo.",image:"https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=700&q=85"},
  {id:3,name:"Margherita Pizza",category:"Pizza",price:249,rating:"4.9",tag:"Veg",desc:"Classic mozzarella, basil and rich tomato sauce.",image:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85"},
  {id:4,name:"Farmhouse Pizza",category:"Pizza",price:329,rating:"4.8",tag:"Chef's pick",desc:"Loaded with peppers, olives, onion and cheese.",image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=85"},
  {id:5,name:"Chicken Dum Biryani",category:"Indian",price:279,rating:"4.9",tag:"Bestseller",desc:"Aromatic basmati rice, tender chicken and spices.",image:"https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=85"},
  {id:6,name:"Paneer Butter Masala",category:"Indian",price:239,rating:"4.7",tag:"Veg favourite",desc:"Soft paneer in a rich, creamy tomato gravy.",image:"https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=85"},
  {id:7,name:"Creamy Alfredo Pasta",category:"Pasta",price:259,rating:"4.8",tag:"Creamy",desc:"Pasta tossed in a silky parmesan cream sauce.",image:"https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=700&q=85"},
  {id:8,name:"Chocolate Brownie",category:"Desserts",price:149,rating:"4.9",tag:"Sweet treat",desc:"Warm, fudgy chocolate brownie. Simply irresistible.",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=85"},
  {id:9,name:"Strawberry Cheesecake",category:"Desserts",price:179,rating:"4.8",tag:"Popular",desc:"Creamy cheesecake topped with strawberry.",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=85"},
  {id:10,name:"Fresh Lime Soda",category:"Drinks",price:79,rating:"4.6",tag:"Refreshing",desc:"Fresh lime, fizz and a little bit of sunshine.",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85"},
  {id:11,name:"Cold Coffee",category:"Drinks",price:129,rating:"4.7",tag:"Chilled",desc:"Smooth, chilled coffee blended to perfection.",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85"},
  {id:12,name:"Veg Hakka Noodles",category:"Indian",price:199,rating:"4.6",tag:"Popular",desc:"Wok-tossed noodles with crunchy vegetables.",image:"https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=85"}
];

let cart = JSON.parse(localStorage.getItem("tastyBitesCart") || "[]");
let activeCategory = "All";
const $ = id => document.getElementById(id);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const fallbackFoodImage = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85";
const saveCart = () => localStorage.setItem("tastyBitesCart", JSON.stringify(cart));

function renderFoods() {
  const term = $("searchInput").value.trim().toLowerCase();
  const shown = foods.filter(f => (activeCategory === "All" || f.category === activeCategory) && (f.name.toLowerCase().includes(term) || f.desc.toLowerCase().includes(term)));
  $("foodGrid").innerHTML = shown.length ? shown.map(f => `
    <article class="food-card">
      <div class="food-image"><img src="${f.image}" alt="${f.name}" loading="lazy" onerror="this.onerror=null;this.src=fallbackFoodImage;"><span class="food-tag">${f.tag}</span></div>
      <div class="food-info"><div class="food-title-row"><h3>${f.name}</h3><span class="rating">★ ${f.rating}</span></div>
      <p>${f.desc}</p><div class="food-bottom"><span class="food-price">${money(f.price)}</span><button class="add-btn" data-add="${f.id}">+ Add</button></div></div>
    </article>`).join("") : `<div class="no-results">No dishes found. Try another search.</div>`;
}
function addToCart(id) {
  const food = foods.find(f => f.id === id);
  const existing = cart.find(i => i.id === id);
  if (existing) existing.quantity++;
  else cart.push({...food, quantity:1});
  saveCart(); renderCart(); showToast(`${food.name} added to your cart!`);
}
function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(i => i.id !== id);
  saveCart(); renderCart();
}
function removeItem(id) { cart = cart.filter(i => i.id !== id); saveCart(); renderCart(); }
function totals() {
  const subtotal = cart.reduce((s,i) => s + i.price*i.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 30;
  return {subtotal, delivery, total:subtotal+delivery};
}
function renderCart() {
  const count = cart.reduce((s,i)=>s+i.quantity,0);
  $("cartCount").textContent = count; $("drawerCount").textContent = `(${count})`;
  $("cartItems").innerHTML = cart.length ? cart.map(i=>`
    <div class="cart-row"><img src="${i.image}" alt="${i.name}"><div><h4>${i.name}</h4><span class="line-price">${money(i.price)} each</span>
      <div class="qty-control"><button data-minus="${i.id}" aria-label="Decrease quantity">−</button><b>${i.quantity}</b><button data-plus="${i.id}" aria-label="Increase quantity">+</button></div>
      <button class="remove" data-remove="${i.id}">Remove</button></div><strong>${money(i.price*i.quantity)}</strong></div>`).join("") : `<div class="empty-cart"><span>🛍️</span><h3>Your cart is empty</h3><p>Add something delicious from our menu.</p></div>`;
  const t=totals(); $("subtotal").textContent=money(t.subtotal); $("deliveryFee").textContent=t.delivery?money(t.delivery):"FREE"; $("cartTotal").textContent=money(t.total); $("checkoutTotal").textContent=money(t.total); $("checkoutOpen").disabled=!cart.length;
}
function openCart(){ $("cartDrawer").classList.add("open"); $("cartDrawer").setAttribute("aria-hidden","false"); $("drawerBackdrop").classList.add("show"); document.body.style.overflow="hidden"; }
function closeCart(){ $("cartDrawer").classList.remove("open"); $("cartDrawer").setAttribute("aria-hidden","true"); $("drawerBackdrop").classList.remove("show"); document.body.style.overflow=""; }
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),2500);}
async function submitForm(form, endpoint, messageEl, successCallback) {
  const button=form.querySelector('button[type="submit"]'); const original=button.textContent;
  button.disabled=true; button.textContent="Please wait...";
  messageEl.textContent=""; messageEl.classList.remove("error");
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json();
    if(!response.ok) throw new Error(result.message || "Something went wrong.");
    messageEl.textContent=result.message;
    if(successCallback) successCallback(result);
    form.reset();
  } catch(err) { messageEl.textContent=err.message; messageEl.classList.add("error"); }
  finally {button.disabled=false;button.textContent=original;}
}

$("foodGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(Number(b.dataset.add));});
$("cartItems").addEventListener("click",e=>{
  const plus=e.target.closest("[data-plus]"),minus=e.target.closest("[data-minus]"),remove=e.target.closest("[data-remove]");
  if(plus)changeQty(Number(plus.dataset.plus),1);
  if(minus)changeQty(Number(minus.dataset.minus),-1);
  if(remove)removeItem(Number(remove.dataset.remove));
});
$("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x===b));renderFoods();});
$("searchInput").addEventListener("input",renderFoods);
$("cartOpen").addEventListener("click",openCart);$("cartClose").addEventListener("click",closeCart);$("drawerBackdrop").addEventListener("click",closeCart);
$("checkoutOpen").addEventListener("click",()=>{if(!cart.length)return;closeCart();$("checkoutModal").classList.add("show");document.body.style.overflow="hidden";});
function closeCheckout(){$("checkoutModal").classList.remove("show");document.body.style.overflow="";}
$("checkoutClose").addEventListener("click",closeCheckout);
$("checkoutModal").addEventListener("click",e=>{if(e.target===$("checkoutModal"))closeCheckout();});
$("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const customer=Object.fromEntries(new FormData(form).entries());
  const payload={customer,items:cart.map(i=>({id:i.id,name:i.name,price:i.price,quantity:i.quantity}))};
  const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent="Placing order...";
  $("checkoutMessage").textContent="";
  fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})
    .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.message);return d;})
    .then(d=>{cart=[];saveCart();renderCart();form.reset();$("checkoutMessage").textContent=`${d.message} Order ID: ${d.orderId}`;showToast("Order placed successfully!");setTimeout(closeCheckout,2800);})
    .catch(err=>{$("checkoutMessage").textContent=err.message;$("checkoutMessage").classList.add("error");})
    .finally(()=>{button.disabled=false;button.textContent="Place order";});
});
$("bookingForm").addEventListener("submit",e=>{e.preventDefault();submitForm(e.currentTarget,"/api/bookings",$("bookingMessage"));});
$("contactForm").addEventListener("submit",e=>{e.preventDefault();submitForm(e.currentTarget,"/api/contact",$("contactMessage"));});
$("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("show"));
$("mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("show")));
$("bookingDate").min=new Date().toISOString().split("T")[0];
$("year").textContent=new Date().getFullYear();
renderFoods();renderCart();
