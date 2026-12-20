const SUPABASE_URL = "https://sewsfaphyplkmzavbrer.supabase.co";
const SUPABASE_KEY = "sb_publishable_K_LZcqWwQgu_KwSig6k62A_MlGThdBM";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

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

// Kawalan menu utama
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

// Kawalan pilihan tambahan
const addonControlKeys = {
 "Extra Kuetiau":"addon-extra-kuetiau",
 "Extra Udang":"addon-extra-udang",
 "Extra Kerang":"addon-extra-kerang",
 "Telur Mata":"addon-telur-mata",
 "Telur Dadar":"addon-telur-dadar",
 "Cili Jeruk":"addon-cili-jeruk"
};

// Kawalan pilihan wajib
const choiceControlKeys = {
 "Char Budget":{
  "Udang":"choice-budget-udang",
  "Kerang":"choice-budget-kerang"
 },
 "Tora-Tora Single Set":{
  "Ayam":"choice-tora-single-ayam",
  "Daging":"choice-tora-single-daging"
 },
 "Tora-Tora Double Set":{
  "Ayam":"choice-tora-double-ayam",
  "Daging":"choice-tora-double-daging"
 },
 "Manpuku Set":{
  "Daging Black Pepper":"choice-manpuku-daging",
  "Ayam Cayenne":"choice-manpuku-ayam"
 },
 "Kiwami Saigo":{
  "Kiwami Banjir":"choice-kiwami-banjir",
  "Kiwami Goreng":"choice-kiwami-goreng"
 }
};

let cart=[];
let menuQty={};
let menuControlStatus={};
let menuControlsLoaded=false;
let menuControlError=null;

const esc=s=>String(s).replace(/[&<>"']/g,c=>({
 "&":"&amp;",
 "<":"&lt;",
 ">":"&gt;",
 '"':"&quot;",
 "'":"&#39;"
}[c]));

function isControlOn(key){
 if(!key) return true;
 if(!(key in menuControlStatus)) return true;
 return menuControlStatus[key]===true;
}

function itemTotal(x){
 return (x.price+x.addons.reduce((s,a)=>s+(addonPrices[a]||0),0))*(x.qty||1);
}

// Simpan pilihan pelanggan sebelum menu dikemas kini
function captureMenuState(){
 const state={choices:{},addons:{},quantities:{}};

 menuData.forEach(([cat,items],c)=>{
  items.forEach((it,i)=>{
   const key=`${c}-${i}`;
   const select=document.getElementById(`choice-${key}`);

   if(select) state.choices[key]=select.value;

   state.addons[key]=[
    ...document.querySelectorAll(`[data-add="${key}"]:checked`)
   ].map(x=>x.value);

   state.quantities[key]=menuQty[key]||1;
  });
 });

 return state;
}

function getAvailableChoices(name,choice){
 if(!choice) return [];

 const keys=choiceControlKeys[name]||{};

 return choice.split(" atau ").filter(option=>{
  const controlKey=keys[option];
  return isControlOn(controlKey);
 });
}

function renderMenu(savedState={}){
 const root=document.getElementById('menu');
 root.innerHTML='';

 if(!menuControlsLoaded){
  root.textContent=menuControlError
   ?"Menu tidak dapat dimuat. Sila refresh halaman."
   :"Sedang memuatkan menu...";
  return;
 }

 menuData.forEach(([cat,items],c)=>{
  const availableItems=items
   .map((it,i)=>({it,i}))
   .filter(({it})=>isControlOn(menuControlKeys[it[0]]));

  if(!availableItems.length) return;

  const sec=document.createElement('section');
  sec.innerHTML=`<h2>${esc(cat)}</h2>`;

  availableItems.forEach(({it,i})=>{
   const [name,price,desc,choice,addons]=it;
   const key=`${c}-${i}`;

   const availableChoices=getAvailableChoices(name,choice);
   const noChoiceAvailable=!!choice&&!availableChoices.length;

   let html=`<div class="item">
   ${menuImages[name]?`<img src="${menuImages[name]}" alt="${esc(name)}" style="width:100%;height:180px;object-fit:cover;border-radius:10px;margin-bottom:10px;">`:''}
   <div class="itemtop">
   <h3>${esc(name)}</h3>
   <span class="price">RM${price.toFixed(2)}</span>
   </div>
   ${desc?`<p class="desc">${esc(desc)}</p>`:''}`;

   if(choice){
    html+=`<label>Pilihan wajib</label>
    <select id="choice-${key}" ${noChoiceAvailable?'disabled':''}>
    <option value="">${noChoiceAvailable?'Tiada pilihan tersedia':'Pilih satu'}</option>
    ${availableChoices.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}
    </select>`;

    if(noChoiceAvailable){
     html+=`<p class="desc">Pilihan buat masa ini tidak tersedia.</p>`;
    }
   }

   const availableAddons=(addons||[]).filter(a=>
    isControlOn(addonControlKeys[a])
   );

   if(availableAddons.length){
    html+=`<label>Pilihan tambahan</label><div class="opts">
    ${availableAddons.map(a=>`<label><input type="checkbox" value="${esc(a)}" data-add="${key}"> ${esc(a)}${a==="Cili Jeruk"?" (Percuma)":""}</label>`).join('')}
    </div>`;
   }

   html+=`<div class="qty" style="margin-top:12px">
   <button onclick="changeQty(${c},${i},-1)">−</button>
   <span id="qty-${key}">${savedState.quantities?.[key]||menuQty[key]||1}</span>
   <button onclick="changeQty(${c},${i},1)">+</button>
   <button class="add" id="add-${key}" onclick="addItem(${c},${i})" ${noChoiceAvailable?'disabled':''}>Tambah ke troli</button>
   </div></div>`;

   sec.insertAdjacentHTML('beforeend',html);

   const select=document.getElementById(`choice-${key}`);
   if(select&&savedState.choices?.[key]){
    if(availableChoices.includes(savedState.choices[key])){
     select.value=savedState.choices[key];
    }
   }

   const savedAddons=savedState.addons?.[key]||[];
   document.querySelectorAll(`[data-add="${key}"]`).forEach(box=>{
    box.checked=savedAddons.includes(box.value);
   });

   menuQty[key]=savedState.quantities?.[key]||menuQty[key]||1;
  });

  root.appendChild(sec);
 });
}

// Ambil status ON/OFF daripada Supabase
async function refreshMenuControls(){
 try{
  const {data,error}=await db
   .from("menu_controls")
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

  if(!menuControlsLoaded){
   renderMenu();
  }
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

 const name=it[0];
 const price=it[1];
 const choice=it[3];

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

 const selected=[
  ...document.querySelectorAll(`[data-add="${c}-${i}"]:checked`)
 ]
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
}

function renderCart(){
 const box=document.getElementById('cartItems');

 if(!cart.length){
  box.textContent="Troli masih kosong.";
  document.getElementById('total').textContent="Jumlah: RM0.00";
  return;
 }

 box.innerHTML=cart.map((x,i)=>`
 <div class="cartrow">
 <span>${i+1}. ${esc(x.name)} × ${x.qty||1} ${x.choice?'- '+esc(x.choice):''}
 <br><small>${x.addons.map(a=>esc(a)+" (RM"+(addonPrices[a]||0).toFixed(2)+")").join(', ')}</small>
 </span>
 <span>RM${itemTotal(x).toFixed(2)}
 <button onclick="removeItem(${i})">×</button>
 </span>
 </div>`).join('');

 document.getElementById('total').textContent=
 "Jumlah: RM"+cart.reduce((s,x)=>s+itemTotal(x),0).toFixed(2);
}

function removeItem(i){
 cart.splice(i,1);
 renderCart();
}

async function checkout(){
 if(!cart.length){
  alert("Troli masih kosong.");
  return;
 }

 // Pastikan menu dalam troli masih ON
 const unavailable=cart.filter(x=>
  x.controlKey&&!isControlOn(x.controlKey)
 );

 if(unavailable.length){
  alert("Maaf, "+unavailable.map(x=>x.name).join(", ")+" sudah tidak tersedia. Sila buang menu tersebut daripada troli.");
  return;
 }

 const customerName=document.getElementById("customerName").value.trim();
 const customerPhone=document.getElementById("customerPhone").value.trim();
 const orderType=document.getElementById("orderType").value;
 const address=document.getElementById("deliveryAddress").value.trim();
 const note=document.getElementById("orderNote").value.trim();

 if(!customerName||!customerPhone){
  alert("Sila isi nama dan nombor telefon.");
  return;
 }

 if(orderType==="Delivery"&&!address){
  alert("Sila isi alamat penghantaran.");
  return;
 }

 const total=cart.reduce((s,x)=>s+itemTotal(x),0);

 const lines=cart.map((x,i)=>
  `${i+1}. ${x.name} × ${x.qty||1}${x.choice?" ("+x.choice+")":""}${x.addons.length?" + "+x.addons.join(", "):""} - RM${itemTotal(x).toFixed(2)}`
 ).join("\n");

 const msg=`Assalamualaikum Acik Iz, saya nak buat pesanan:
Nama: ${customerName}
Telefon: ${customerPhone}
Jenis pesanan: ${orderType}${orderType==="Delivery"?"\nAlamat: "+address:""}
${lines}
Jumlah pesanan: RM${total.toFixed(2)}${note?"\nNota: "+note:""}`;

 const button=document.getElementById("checkoutButton");
 button.disabled=true;
 button.textContent="Sedang menyimpan pesanan...";

 try{
  const orderItems=cart.map(x=>({
   name:x.name,
   price:x.price,
   choice:x.choice,
   addons:x.addons,
   quantity:x.qty||1,
   item_total:itemTotal(x)
  }));

  const {error}=await db.from("orders").insert({
   customer_name:customerName,
   customer_phone:customerPhone,
   order_type:orderType,
   delivery_address:address,
   order_items:orderItems,
   total_amount:total,
   notes:note,
   status:"Baru"
  });

  if(error){
   console.error("Ralat simpan pesanan:",error);
   alert("Pesanan belum berjaya disimpan.\n"+error.message+"\nSila cuba sekali lagi.");
   button.disabled=false;
   button.textContent="Hantar pesanan melalui WhatsApp";
   return;
  }

  button.textContent="Pesanan disimpan!";
  alert("Pesanan berjaya direkodkan dalam Kedai. WhatsApp akan dibuka sekarang.");

  const phone="60122854147";
  location.href=`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;

 }catch(error){
  console.error(error);
  alert("Ralat sambungan. Pesanan belum disimpan.\n"+error.message);
  button.disabled=false;
  button.textContent="Hantar pesanan melalui WhatsApp";
 }
}

// Muatkan kawalan sebelum paparkan menu
renderCart();
refreshMenuControls();

// Semak perubahan status menu setiap 15 saat
setInterval(refreshMenuControls,15000);

// Semak semula apabila pelanggan kembali ke halaman
document.addEventListener("visibilitychange",()=>{
 if(!document.hidden){
  refreshMenuControls();
 }
});

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js');
}
