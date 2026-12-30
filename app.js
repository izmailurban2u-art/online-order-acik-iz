const SUPABASE_URL = "https://sewsfaphyplkmzavbrer.supabase.co";
const SUPABASE_KEY = "sb_publishable_K_LZcqWwQgu_KwSig6k62A_MlGThdBM";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    storageKey: "acikiz-order-auth"
  }
});

const menuData = [
["Char Kuetiau Banjir",[
["Char Kosong-Kosong",6.5,"Char Kuetiau Tanpa Seafood.",null,["Extra Kuetiau","Telur Mata","Telur Dadar","Cili Jeruk"]],
["Char Budget",7.5,"Char Kuetiau Udang Atau Kerang","Udang atau Kerang",["Extra Kuetiau","Extra Udang","Extra Kerang","Telur Mata","Telur Dadar","Cili Jeruk"]],
["Char Banjir",9,"Char Kuetiau Udang Campur Kerang.",null,["Extra Kuetiau","Extra Udang","Extra Kerang","Telur Mata","Telur Dadar","Cili Jeruk"]],
["Char Banjir Kilat",10,"Char Kuetiau Udang Campur Kerang Dan Telur Mata.",null,["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]],
["Char Budget Cunn",13.5,"Char Kuetiau Budget udang dan kerang bersama udang spicy.",null,["Cili Jeruk"]],
["Char Gempa",17,"Char Banjir Kilat + Udang Spicy.",null,["Cili Jeruk"]]
]],
["Char Kuetiau Goreng",[
["Char Kemarau",11,"Kuetiau Goreng Udang Kerang & Telur Dadar Udang Jeruk.",null,["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]],
["Char Konflik",10.5,"Kuetiau Goreng Udang Kerang Balut Telur Pattaya.",null,["Extra Kuetiau","Extra Udang","Extra Kerang","Cili Jeruk"]],
["Char KeBenaran",10.5,"Kuetiau Goreng Sotong Telur Pattaya.",null,["Extra Kuetiau","Cili Jeruk"]]
]],
["Menu Santai",[
["Tora-Tora Single Set",10,"Burger single daging atau ayam, cheese, nenas grill, 60g nachos dan cheese sos.","Ayam atau Daging"],
["Tora-Tora Double Set",15,"Burger double daging atau ayam, double cheese, nenas grill, 100g nachos dan 2 sos.","Ayam atau Daging"],
["Manpuku Set",8,"Roti John Daging Black Pepper atau Ayam Cayenne, 50g nachos dan cheese sos.","Daging Black Pepper atau Ayam Cayenne"],
["Pipi Zola Chicken Roll (Mesra Kanak2)",6,"4 keping roti Gardenia gulung berinti mushroom chicken mayo bersama cheese sos."],
["Papa Zola Spicy Sardine Roll",7,"5 keping roti Gardenia roll berinti sardine spicy dihidang bersama cheese sos."],
["Nachos",5.5,"100g nachos bersama Pitmaster sos dan cheese sos."]
]],
["Add Onn",[
["Udang Spicy",8.5],
["Telur Mata",1.8],
["Telur Dadar",2.2],
["Udang Extra",6],
["Kerang Extra",2.5],
["Kuetiau Extra",1]
]],
["Special Edition Menu",[
["Kiwami Saigo",22,"Kiwami Banjir: Char Kuetiau Banjir udang, kerang dan sotong bersama 2 telur mata serta udang & sotong spicy. Kiwami Goreng: Kuetiau goreng udang, kerang dan sotong balut Pattaya bersama udang dan sotong spicy.","Kiwami Banjir atau Kiwami Goreng",["Extra Kuetiau","Cili Jeruk"]]
]]
];

const menuImages = {
 "Char Budget":"./char-budget.JPG",
 "Char Banjir":"./char-banjir.JPG",
 "Char Banjir Kilat":"https://izmailurban2u-art.github.io/online-order-acik-iz/char-banjir-kilat.JPG",
 "Char Budget Cunn":"./char-budget-cun.JPG",
 "Char Gempa":"./char-gempa.JPG",
 "Char Kemarau":"./char-kemarau.JPG",
 "Char Konflik":"./char-konflik.JPG",
 "Char KeBenaran":"./char-kebenaran.JPG",
 "Tora-Tora Single Set":"./tora2.JPG",
 "Tora-Tora Double Set":"./tora2.JPG",
 "Manpuku Set":"./manpuku.JPG",
 "Pipi Zola Chicken Roll (Mesra Kanak2)":"./pipi-zola.JPG",
 "Papa Zola Spicy Sardine Roll":"./papa-zola.JPG",
 "Nachos":"./nachos.JPG"
};

const addonPrices = {
 "Extra Kuetiau":1,
 "Extra Udang":6,
 "Extra Kerang":2.5,
 "Telur Mata":1.8,
 "Telur Dadar":2.2,
 "Cili Jeruk":0
};

const menuControlKeys = {
 "Char Kosong-Kosong":"menu-char-kosong",
 "Char Budget":"menu-char-budget",
 "Char Banjir":"menu-char-banjir",
 "Char Banjir Kilat":"menu-char-kilat",
 "Char Budget Cunn":"menu-char-cunn",
 "Char Gempa":"menu-char-gempa",
 "Char Kemarau":"menu-kemarau",
 "Char Konflik":"menu-konflik",
 "Char KeBenaran":"menu-kebenaran",
 "Tora-Tora Single Set":"menu-tora-single",
 "Tora-Tora Double Set":"menu-tora-double",
 "Manpuku Set":"menu-manpuku",
 "Pipi Zola Chicken Roll (Mesra Kanak2)":"menu-pipi-zola",
 "Papa Zola Spicy Sardine Roll":"menu-papa-zola",
 "Nachos":"menu-nachos",
 "Udang Spicy":"menu-udang-spicy",
 "Telur Mata":"menu-telur-mata",
 "Telur Dadar":"menu-telur-dadar",
 "Udang Extra":"menu-udang-extra",
 "Kerang Extra":"menu-kerang-extra",
 "Kuetiau Extra":"menu-kuetiau-extra",
 "Kiwami Saigo":"menu-kiwami-saigo"
};

const addonControlKeys = {
 "Extra Kuetiau":"addon-extra-kuetiau",
 "Extra Udang":"addon-extra-udang",
 "Extra Kerang":"addon-extra-kerang",
 "Telur Mata":"addon-telur-mata",
 "Telur Dadar":"addon-telur-dadar",
 "Cili Jeruk":"addon-cili-jeruk"
};

const choiceControlKeys = {
 "Char Budget":{"Udang":"choice-budget-udang","Kerang":"choice-budget-kerang"},
 "Tora-Tora Single Set":{"Ayam":"choice-tora-single-ayam","Daging":"choice-tora-single-daging"},
 "Tora-Tora Double Set":{"Ayam":"choice-tora-double-ayam","Daging":"choice-tora-double-daging"},
 "Manpuku Set":{"Daging Black Pepper":"choice-manpuku-daging","Ayam Cayenne":"choice-manpuku-ayam"},
 "Kiwami Saigo":{"Kiwami Banjir":"choice-kiwami-banjir","Kiwami Goreng":"choice-kiwami-goreng"}
};

let cart=[];
let menuQty={};
let menuControlStatus={};
let menuControlsLoaded=false;
let menuControlError=null;

let storeIsOpen=false;
let storeStatusLoaded=false;
let storeStatusError=null;
let storeStatusMessage="";

const STORE_TIMEZONE="Asia/Kuala_Lumpur";

const esc=s=>String(s).replace(/[&<>"']/g,c=>({
 "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

function isControlOn(key){
 if(!key) return true;
 if(!(key in menuControlStatus)) return true;
 return menuControlStatus[key]===true;
}

function itemTotal(x){
 return (x.price+x.addons.reduce((s,a)=>s+(addonPrices[a]||0),0))*(x.qty||1);
}

function getMalaysiaTime(){
 const parts=new Intl.DateTimeFormat("en-GB",{
  timeZone:STORE_TIMEZONE,
  weekday:"long",
  hour:"2-digit",
  minute:"2-digit",
  hourCycle:"h23"
 }).formatToParts(new Date());

 const values={};
 parts.forEach(p=>values[p.type]=p.value);

 return {
  day:values.weekday.toLowerCase(),
  minutes:Number(values.hour)*60+Number(values.minute)
 };
}

function isWithinOperatingHours(hours){
 if(!hours||typeof hours!=="object") return false;

 const now=getMalaysiaTime();
 const today=hours[now.day];
 if(!today) return false;

 const slots=Array.isArray(today)?today:[today];

 return slots.some(slot=>{
  if(!slot||!slot.open||!slot.close) return false;

  const openParts=slot.open.split(":").map(Number);
  const closeParts=slot.close.split(":").map(Number);

  if(openParts.length!==2||closeParts.length!==2) return false;
  if(openParts.some(Number.isNaN)||closeParts.some(Number.isNaN)) return false;

  const open=openParts[0]*60+openParts[1];
  let close=closeParts[0]*60+closeParts[1];

  if(slot.close==="23:59") close=1440;

  return now.minutes>=open&&now.minutes<close;
 });
}

function updateStoreStatusUI(){
 const menu=document.getElementById("menu");
 let notice=document.getElementById("storeStatusNotice");

 if(!notice&&menu&&menu.parentNode){
  notice=document.createElement("div");
  notice.id="storeStatusNotice";
  notice.style.cssText="padding:12px;margin:12px 0;border-radius:10px;text-align:center;line-height:1.6;";

  notice.innerHTML=`
   <div id="storeStatusMessage" style="font-weight:bold;"></div>
   <div style="margin-top:12px;padding-top:10px;border-top:1px solid #0002;font-size:13px;">
    <strong>🕒 Waktu Operasi</strong><br>
    Isnin – Jumaat: 7:30 malam – 12:30 pagi<br>
    Sabtu: 7:30 malam – 1:00 pagi<br>
    Ahad: Tutup
   </div>
  `;

  menu.parentNode.insertBefore(notice,menu);
 }

 if(notice){
  const message=notice.querySelector("#storeStatusMessage");

  if(message){
   if(!storeStatusLoaded){
    message.textContent="Sedang menyemak waktu operasi...";
    notice.style.background="#eeeeee";
    notice.style.color="#333333";
   }else if(storeIsOpen){
    message.textContent="Kedai sedang dibuka. Pesanan diterima seperti biasa.";
    notice.style.background="#e3f5e5";
    notice.style.color="#176b2c";
   }else{
    message.textContent=storeStatusMessage||"Maaf, kedai sedang tutup. Pesanan belum boleh dibuat.";
    notice.style.background="#fde8e8";
    notice.style.color="#a51d1d";
   }
  }
 }

 const button=document.getElementById("checkoutButton");

 if(button){
  if(window.__acikIzPreorderMode===true){
   button.disabled=window.__acikIzPreorderAllowed!==true;
   button.textContent=button.disabled?"Pra-Tempahan tidak tersedia":"Hantar Pra-Tempahan";
  }else if(!storeStatusLoaded||!storeIsOpen){
   button.disabled=true;
   button.textContent="Pesanan ditutup buat sementara";
  }else{
   button.disabled=false;
   button.textContent="Hantar pesanan melalui WhatsApp";
  }
 }
}

async function refreshStoreStatus(){
 try{
  const {data,error}=await db.from("store_settings")
   .select("operating_hours,special_close,special_close_message")
   .eq("id",1).maybeSingle();

  if(error) throw error;
  if(!data) throw new Error("Tetapan waktu operasi tidak dijumpai.");

  storeStatusLoaded=true;
  storeStatusError=null;

  if(data.special_close===true){
   storeIsOpen=false;
   storeStatusMessage=data.special_close_message||
    "Kedai ditutup sementara. Pesanan tidak diterima buat masa ini.";
  }else{
   storeIsOpen=isWithinOperatingHours(data.operating_hours);
   storeStatusMessage=storeIsOpen?"":
    "Maaf, kedai sedang tutup. Sila buat pesanan semasa waktu operasi.";
  }

  updateStoreStatusUI();
  return storeIsOpen;

 }catch(error){
  console.error("Ralat mendapatkan waktu operasi:",error);
  storeIsOpen=false;
  storeStatusLoaded=true;
  storeStatusError=error.message;
  storeStatusMessage="Status kedai tidak dapat disahkan. Pesanan ditutup sementara.";
  updateStoreStatusUI();
  return false;
 }
}

function captureMenuState(){
 const state={choices:{},addons:{},quantities:{}};

 menuData.forEach(([cat,items],c)=>{
  items.forEach((it,i)=>{
   const key=`${c}-${i}`;
   const select=document.getElementById(`choice-${key}`);
   if(select) state.choices[key]=select.value;

   state.addons[key]=[...document.querySelectorAll(`[data-add="${key}"]:checked`)]
    .map(x=>x.value);

   state.quantities[key]=menuQty[key]||1;
  });
 });

 return state;
}

function getAvailableChoices(name,choice){
 if(!choice) return [];
 const keys=choiceControlKeys[name]||{};
 return choice.split(" atau ").filter(option=>isControlOn(keys[option]));
}

function renderMenu(savedState={}){
 const root=document.getElementById("menu");
 root.innerHTML="";

 if(!menuControlsLoaded){
  root.textContent=menuControlError?
   "Menu tidak dapat dimuat. Sila refresh halaman.":
   "Sedang memuatkan menu...";
  return;
 }

 menuData.forEach(([cat,items],c)=>{
  const availableItems=items.map((it,i)=>({it,i}))
   .filter(({it})=>isControlOn(menuControlKeys[it[0]]));

  if(!availableItems.length) return;

  const sec=document.createElement("section");
  sec.innerHTML=`<h2>${esc(cat)}</h2>`;

  availableItems.forEach(({it,i})=>{
   const [name,price,desc,choice,addons]=it;
   const key=`${c}-${i}`;
   const availableChoices=getAvailableChoices(name,choice);
   const noChoiceAvailable=!!choice&&!availableChoices.length;

   let html=`<div class="item">
   ${menuImages[name]?`<img src="${menuImages[name]}" alt="${esc(name)}" style="width:100%;height:180px;object-fit:cover;border-radius:10px;margin-bottom:10px;">`:''}
   <div class="itemtop"><h3>${esc(name)}</h3><span class="price">RM${price.toFixed(2)}</span></div>
   ${desc?`<p class="desc">${esc(desc)}</p>`:""}`;

   if(choice){
    html+=`<label>Pilihan wajib</label>
    <select id="choice-${key}" ${noChoiceAvailable?"disabled":""}>
    <option value="">${noChoiceAvailable?"Tiada pilihan tersedia":"Pilih satu"}</option>
    ${availableChoices.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")}
    </select>`;

    if(noChoiceAvailable){
     html+=`<p class="desc">Pilihan buat masa ini tidak tersedia.</p>`;
    }
   }

   const availableAddons=(addons||[])
    .filter(a=>isControlOn(addonControlKeys[a]));

   if(availableAddons.length){
    html+=`<label>Pilihan tambahan</label><div class="opts">
    ${availableAddons.map(a=>`<label><input type="checkbox" value="${esc(a)}" data-add="${key}"> ${esc(a)}${a==="Cili Jeruk"?" (Percuma)":""}</label>`).join("")}
    </div>`;
   }

   html+=`<div class="qty" style="margin-top:12px">
   <button onclick="changeQty(${c},${i},-1)">−</button>
   <span id="qty-${key}">${savedState.quantities?.[key]||menuQty[key]||1}</span>
   <button onclick="changeQty(${c},${i},1)">+</button>
   <button class="add" id="add-${key}" onclick="addItem(${c},${i})" ${noChoiceAvailable?"disabled":""}>Tambah ke troli</button>
   </div></div>`;

   sec.insertAdjacentHTML("beforeend",html);

   const select=document.getElementById(`choice-${key}`);
   if(select&&savedState.choices?.[key]&&availableChoices.includes(savedState.choices[key])){
    select.value=savedState.choices[key];
   }

   const savedAddons=savedState.addons?.[key]||[];
   document.querySelectorAll(`[data-add="${key}"]`)
    .forEach(box=>box.checked=savedAddons.includes(box.value));

   menuQty[key]=savedState.quantities?.[key]||menuQty[key]||1;
  });

  root.appendChild(sec);
 });
}

async function refreshMenuControls(){
 try{
  const {data,error}=await db.from("menu_controls")
   .select("item_key,is_available");

  if(error) throw error;

  const newStatus={};
  (data||[]).forEach(item=>{
   newStatus[item.item_key]=item.is_available===true;
  });

  const changed=JSON.stringify(newStatus)!==JSON.stringify(menuControlStatus);

  if(changed||!menuControlsLoaded){
   const savedState=captureMenuState();

   menuControlStatus=newStatus;
   menuControlsLoaded=true;
   menuControlError=null;

   renderMenu(savedState);
  }

 }catch(error){
  console.error("Ralat mendapatkan kawalan menu:",error);
  menuControlError=error.message;
  if(!menuControlsLoaded) renderMenu();
 }
}

function changeQty(c,i,delta){
 const key=`${c}-${i}`;
 menuQty[key]=Math.max(1,(menuQty[key]||1)+delta);

 const qty=document.getElementById(`qty-${key}`);
 if(qty) qty.textContent=menuQty[key];
}

function addItem(c,i){
 if(!menuControlsLoaded){
  alert("Menu sedang dimuatkan. Sila cuba sebentar lagi.");
  return;
 }

 const [,items]=menuData[c];
 const it=items[i];
 const name=it[0],price=it[1],choice=it[3];
 const menuKey=menuControlKeys[name];

 if(!isControlOn(menuKey)){
  alert("Maaf, menu ini sudah tidak tersedia.");
  refreshMenuControls();
  return;
 }

 const select=document.getElementById(`choice-${c}-${i}`);

 if(choice){
  const availableChoices=getAvailableChoices(name,choice);

  if(!availableChoices.length){
   alert("Maaf, semua pilihan untuk menu ini tidak tersedia.");
   return;
  }

  if(!select||!select.value||!availableChoices.includes(select.value)){
   alert("Sila pilih "+choice+".");
   return;
  }
 }

 const selected=[...document.querySelectorAll(`[data-add="${c}-${i}"]:checked`)]
  .map(x=>x.value)
  .filter(a=>isControlOn(addonControlKeys[a]));

 const qty=menuQty[`${c}-${i}`]||1;

 cart.push({
  name,
  price,
  choice:select?.value||"",
  addons:selected,
  qty,
  controlKey:menuKey
 });

 menuQty[`${c}-${i}`]=1;

 const qtyDisplay=document.getElementById(`qty-${c}-${i}`);
 if(qtyDisplay) qtyDisplay.textContent="1";

 renderCart();
  showAddToCartPopup(name,qty);
}

let addToCartPopup=null;

function showAddToCartPopup(itemName,quantity){
 if(!addToCartPopup){
  const overlay=document.createElement("div");
  overlay.id="addToCartPopup";
  overlay.style.cssText="position:fixed;inset:0;z-index:100000;background:#0009;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;";
  overlay.innerHTML=`
   <div role="dialog" aria-modal="true" aria-labelledby="addToCartTitle" style="width:100%;max-width:360px;background:#171717;color:#fff;border:2px solid #ffd43b;border-radius:14px;padding:20px;box-sizing:border-box;text-align:center;box-shadow:0 8px 30px #0005;">
    <div style="font-size:28px;margin-bottom:8px;">🛒</div>
    <h3 id="addToCartTitle" style="color:#ffd43b;margin:0 0 8px;">Item ditambah ke troli!</h3>
    <p id="addToCartItem" style="font-size:14px;line-height:1.5;margin:0 0 18px;"></p>
    <button type="button" id="addToCartCheckout" style="width:100%;padding:13px;margin-bottom:9px;background:#c62828;color:#fff;">Ke Checkout</button>
    <button type="button" id="addToCartContinue" style="width:100%;padding:13px;background:#ffd43b;color:#171717;">Sambung Order</button>
   </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector("#addToCartContinue").addEventListener("click",()=>{overlay.style.display="none";});
  overlay.querySelector("#addToCartCheckout").addEventListener("click",()=>{
   overlay.style.display="none";
   const checkoutSection=document.querySelector(".cart");
   if(checkoutSection) checkoutSection.scrollIntoView({behavior:"smooth",block:"start"});
  });
  addToCartPopup=overlay;
 }
 addToCartPopup.querySelector("#addToCartItem").textContent=itemName+" × "+quantity+" berjaya dimasukkan.";
 addToCartPopup.style.display="flex";
}



function renderCart(){
 const box=document.getElementById("cartItems");

 if(!cart.length){
  box.textContent="Troli masih kosong.";
  document.getElementById("total").textContent="Jumlah: RM0.00";
  return;
 }

 box.innerHTML=cart.map((x,i)=>`
 <div class="cartrow">
 <span>${i+1}. ${esc(x.name)} ${x.choice?"- "+esc(x.choice):""}
 <br><small>${x.addons.map(a=>esc(a)+" (RM"+(addonPrices[a]||0).toFixed(2)+")").join(", ")}</small>
 <br>
 <span style="display:inline-flex;align-items:center;gap:10px;margin-top:8px;">
 <button type="button" onclick="changeCartQty(${i},-1)">−</button>
 <strong>${x.qty||1}</strong>
 <button type="button" onclick="changeCartQty(${i},1)">+</button>
 </span>
 </span>
 <span>RM${itemTotal(x).toFixed(2)}<button onclick="removeItem(${i})">×</button></span>
 </div>`).join("");

 document.getElementById("total").textContent=
  "Jumlah sebelum diskaun: RM"+
  cart.reduce((s,x)=>s+itemTotal(x),0).toFixed(2);
}

function changeCartQty(i,delta){
 if(!cart[i]) return;

 cart[i].qty=Math.max(1,(cart[i].qty||1)+delta);

 renderCart();
}

function removeItem(i){
 cart.splice(i,1);
 renderCart();
}

function validateCustomerPhone(){
 const phoneInput=document.getElementById("customerPhone");
 const phone=phoneInput.value.trim();
 const digits=phone.replace(/\D/g,"");

 if(!phone){
  alert("Nombor telefon wajib diisi sebelum pesanan dihantar.");
  phoneInput.focus();
  return false;
 }

 if(digits.length<8||digits.length>15){
  alert("Sila masukkan nombor telefon yang sah.");
  phoneInput.focus();
  return false;
 }

 return true;
}

async function checkout(){
 if(!cart.length){
  alert("Troli masih kosong.");
  return;
 }

 const button=document.getElementById("checkoutButton");
 button.disabled=true;
 button.textContent="Menyemak waktu operasi...";

 const openNow=await refreshStoreStatus();

 if(!openNow){
  alert(storeStatusMessage||"Maaf, kedai sedang tutup. Pesanan tidak dapat dihantar.");
  return;
 }

 const unavailable=cart.filter(x=>x.controlKey&&!isControlOn(x.controlKey));

 if(unavailable.length){
  alert("Maaf, "+unavailable.map(x=>x.name).join(", ")+" sudah tidak tersedia. Sila buang menu tersebut daripada troli.");
  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
  return;
 }

 const customerName=document.getElementById("customerName").value.trim();

 if(!customerName){
  alert("Sila isi nama pelanggan.");
  document.getElementById("customerName").focus();
  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
  return;
 }

 if(!validateCustomerPhone()){
  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
  return;
 }

 const customerPhone=document.getElementById("customerPhone").value.trim();
 const orderType=document.getElementById("orderType").value;
 const address=document.getElementById("deliveryAddress").value.trim();
 const note=document.getElementById("orderNote").value.trim();
 const promoCode=document.getElementById("promoCode")?.value.trim().toUpperCase()||"";
 const focPromoCode=document.getElementById("focPromoCode")?.value.trim().toUpperCase()||"";

 if(orderType==="Delivery"&&!address){
  alert("Sila isi alamat penghantaran.");
  document.getElementById("deliveryAddress").focus();
  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
  return;
 }

 const orderItems=cart.map(x=>({
  name:x.name,
  price:x.price,
  choice:x.choice,
  addons:x.addons,
  quantity:x.qty||1,
  item_total:itemTotal(x)
 }));

 button.textContent="Sedang menyimpan pesanan...";

 try{
  const finalStoreCheck=await refreshStoreStatus();

  if(!finalStoreCheck){
   alert(storeStatusMessage||"Kedai telah ditutup. Pesanan tidak dapat dihantar.");
   return;
  }

  if(!validateCustomerPhone()){
   button.disabled=false;
   button.textContent="Hantar pesanan melalui WhatsApp";
   return;
  }

  const finalPhone=document.getElementById("customerPhone").value.trim();

  const {data,error}=await db.rpc("place_order_with_promo",{
   p_customer_name:customerName,
   p_customer_phone:finalPhone,
   p_order_type:orderType,
   p_delivery_address:address,
   p_order_items:orderItems,
   p_notes:note,
   p_discount_code:promoCode||null,
   p_foc_code:focPromoCode||null
  });

  if(error) throw error;

  if(!data||data.success!==true){
   throw new Error("Pesanan tidak berjaya disimpan.");
  }

  const lines=cart.map((x,i)=>
   `${i+1}. ${x.name} × ${x.qty||1}${x.choice?" ("+x.choice+")":""}${x.addons.length?" + "+x.addons.join(", "):""} - RM${itemTotal(x).toFixed(2)}`
  ).join("\n");

  const msg=`Assalamualaikum Acik Iz, saya nak buat pesanan:
No. Resit: #${data.order_no}
Nama: ${customerName}
Telefon: ${finalPhone}
Jenis pesanan: ${orderType}${orderType==="Delivery"?"\nAlamat: "+address:""}
${lines}${data.reward_item?"\n🎁 Item FOC: "+data.reward_item.name+(data.reward_item.choice?" ("+data.reward_item.choice+")":"")+" × "+data.reward_item.quantity+" - RM0.00":""}
Jumlah asal: RM${Number(data.subtotal).toFixed(2)}
${Number(data.discount)>0?"Kod diskaun: "+(data.discount_code||promoCode)+"\nDiskaun: -RM"+Number(data.discount).toFixed(2)+"\n":""}${data.foc_code?"Kod FOC: "+data.foc_code+"\n":""}Jumlah perlu dibayar: RM${Number(data.total).toFixed(2)}${note?"\nNota: "+note:""}`;

  button.textContent="Pesanan disimpan!";

  alert("Pesanan berjaya direkodkan!\nNombor resit anda: #"+data.order_no+"\nSimpan nombor ini untuk jejak order.");

  const whatsappNumber="60122854147";
  location.href=`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;

 }catch(error){
  console.error("Ralat simpan pesanan:",error);

  alert("Pesanan belum berjaya disimpan.\n"+error.message+"\nSila cuba sekali lagi.");

  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
 }
}

renderCart();
refreshMenuControls();
refreshStoreStatus();

setInterval(refreshMenuControls,15000);
setInterval(refreshStoreStatus,30000);

document.addEventListener("visibilitychange",()=>{
 if(!document.hidden){
  refreshMenuControls();
  refreshStoreStatus();
 }
});

if("serviceWorker" in navigator){
 navigator.serviceWorker.register("./sw.js");
}

// ===== JEJAK ORDER =====
(function(){
 const menu=document.getElementById("menu");
 if(!menu||!menu.parentNode) return;

 let timer=null;
 let session=0;
 let fails=0;

 const openButton=document.createElement("button");
 openButton.type="button";
 openButton.textContent="📦 Jejak Order";
 openButton.style.cssText="width:100%;padding:14px;margin:12px 0;font-weight:bold;";
 menu.parentNode.insertBefore(openButton,menu);

 const page=document.createElement("div");
 page.style.cssText="display:none;position:fixed;inset:0;overflow-y:auto;background:#fff;color:#222;z-index:99999;padding:20px;box-sizing:border-box;";
 page.innerHTML=`
  <div style="max-width:420px;margin:0 auto;">
   <button type="button" id="trackClose" style="padding:10px 16px;">⬅ Kembali</button>
   <h2>📦 Jejak Order</h2>
   <p>Masukkan nombor resit sahaja untuk semak status pesanan.</p>
   <form id="trackForm">
    <input id="trackNo" type="text" placeholder="Nombor resit, contoh #023" required style="width:100%;padding:12px;margin-bottom:10px;box-sizing:border-box;">
    <button type="submit" id="trackSubmit" style="width:100%;padding:14px;">Semak Status</button>
   </form>
   <p id="trackMessage" style="font-weight:bold;"></p>
   <div id="trackResult"></div>
  </div>`;
 document.body.appendChild(page);

 const $=id=>page.querySelector("#"+id);

 function stopTracking(){
  session++;
  clearTimeout(timer);
  timer=null;
  $("trackSubmit").disabled=false;
 }

 function showStatus(order){
  const status=String(order.status||"BARU").toUpperCase();
  const delivery=String(order.order_type||"").toLowerCase().includes("delivery");
  const steps=[
   ["BARU","Order dihantar"],
   ["DITERIMA","Order diterima"],
   ["PREPARING","Sedang dimasak"],
   ["READY","Order siap"],
   ...(delivery?[["OTW","Dalam perjalanan"]]:[]),
   ["SELESAI","Selesai"]
  ];
  const current=steps.findIndex(s=>s[0]===status);
  const box=$("trackResult");
  box.innerHTML="";

  const title=document.createElement("h3");
  title.textContent="Resit #"+String(order.order_no).padStart(3,"0");
  const now=document.createElement("p");
  now.textContent="Status: "+(current>=0?steps[current][1]:status);
  box.append(title,now);

  steps.forEach(([key,label],i)=>{
   const row=document.createElement("div");
   const done=current>=0&&(i<current||status==="SELESAI");
   const active=i===current&&status!=="SELESAI";
   row.textContent=(done?"✅ ":active?"🟠 ":"⚪ ")+label;
   row.style.cssText="padding:12px;margin-bottom:6px;border-radius:8px;background:"+(active?"#fff1d6":"#f4f4f4")+";font-weight:"+(active?"bold":"normal")+";";
   box.appendChild(row);
  });
 }

 async function check(receipt,mySession,found){
  // Jimat data bila skrin tertutup
  if(found&&document.hidden){
   timer=setTimeout(()=>check(receipt,mySession,true),15000);
   return;
  }

  let order=null;
  let failed=false;

  try{
   const {data,error}=await db.rpc("track_order",{p_order_no:receipt});
   if(error) throw error;
   order=data&&data[0]?data[0]:null;
  }catch(error){
   console.error("Ralat jejak order:",error);
   failed=true;
  }

  // Pelanggan dah tutup atau buat carian baru
  if(mySession!==session) return;
  $("trackSubmit").disabled=false;

  if(order){
   found=true;
   fails=0;
   showStatus(order);
   if(String(order.status).toUpperCase()==="SELESAI"){
    $("trackMessage").textContent="Order selesai. Terima kasih! ❤️";
    return;
   }
   $("trackMessage").textContent="Status dikemas kini setiap 15 saat.";
  }else if(!found){
   $("trackMessage").textContent=failed
    ?"Tidak dapat menyemak sekarang. Semak internet dan cuba lagi."
    :"Order tidak dijumpai. Semak nombor atau cuba lagi nanti.";
   return;
  }else{
   fails++;
   if(fails>=3){
    $("trackMessage").textContent="Kemas kini terhenti. Tekan Semak Status untuk cuba lagi.";
    return;
   }
   $("trackMessage").textContent="Belum dapat kemas kini. Akan cuba lagi.";
  }

  timer=setTimeout(()=>check(receipt,mySession,true),15000);
 }

 openButton.onclick=()=>{
  page.style.display="block";
 };

 $("trackClose").onclick=()=>{
  stopTracking();
  page.style.display="none";
  $("trackForm").reset();
  $("trackMessage").textContent="";
  $("trackResult").innerHTML="";
 };

 $("trackForm").onsubmit=event=>{
  event.preventDefault();
  stopTracking();
  fails=0;
  $("trackResult").innerHTML="";
  $("trackMessage").textContent="Sedang menyemak...";
  $("trackSubmit").disabled=true;
  check($("trackNo").value.trim(),session,false);
 };
})();
