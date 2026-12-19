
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

let cart=[];
let menuQty={};

const esc=s=>String(s).replace(/[&<>"']/g,c=>({
 "&":"&amp;",
 "<":"&lt;",
 ">":"&gt;",
 '"':"&quot;",
 "'":"&#39;"
}[c]));

function itemTotal(x){
 return (x.price+x.addons.reduce((s,a)=>s+(addonPrices[a]||0),0))*(x.qty||1);
}

function renderMenu(){
 const root=document.getElementById('menu');
 root.innerHTML='';

 menuData.forEach(([cat,items],c)=>{
  const sec=document.createElement('section');
  sec.innerHTML=`<h2>${cat}</h2>`;

  items.forEach((it,i)=>{
   const [name,price,desc,choice,addons]=it;

   let html=`<div class="item">
   ${menuImages[name]?`<img src="${menuImages[name]}" alt="${name}" style="width:100%;height:180px;object-fit:cover;border-radius:10px;margin-bottom:10px;">`:''}
   <div class="itemtop">
   <h3>${name}</h3>
   <span class="price">RM${price.toFixed(2)}</span>
   </div>
   ${desc?`<p class="desc">${desc}</p>`:''}`;

   if(choice){
    html+=`<label>Pilihan wajib</label>
    <select id="choice-${c}-${i}">
    <option value="">Pilih satu</option>
    ${choice.split(" atau ").map(x=>`<option>${x}</option>`).join('')}
    </select>`;
   }

   if(addons?.length){
    html+=`<label>Pilihan tambahan</label><div class="opts">
    ${addons.map(a=>`<label><input type="checkbox" value="${a}" data-add="${c}-${i}"> ${a}${a==="Cili Jeruk"?" (Percuma)":""}</label>`).join('')}
    </div>`;
   }

   html+=`<div class="qty" style="margin-top:12px">
   <button onclick="changeQty(${c},${i},-1)">−</button>
   <span id="qty-${c}-${i}">1</span>
   <button onclick="changeQty(${c},${i},1)">+</button>
   <button class="add" onclick="addItem(${c},${i})">Tambah ke troli</button>
   </div></div>`;

   sec.insertAdjacentHTML('beforeend',html);
  });

  root.appendChild(sec);
 });
}

function changeQty(c,i,delta){
 const key=`${c}-${i}`;
 menuQty[key]=Math.max(1,(menuQty[key]||1)+delta);
 document.getElementById(`qty-${key}`).textContent=menuQty[key];
}

function addItem(c,i){
 const [,items]=menuData[c];
 const it=items[i];
 const name=it[0];
 const price=it[1];
 const choice=it[3];

 const select=document.getElementById(`choice-${c}-${i}`);

 if(choice&&!select.value){
  alert("Sila pilih "+choice+".");
  return;
 }

 const selected=[...document.querySelectorAll(`[data-add="${c}-${i}"]:checked`)].map(x=>x.value);
 const qty=menuQty[`${c}-${i}`]||1;

 cart.push({
  name,
  price,
  choice:select?.value||"",
  addons:selected,
  qty
 });

 menuQty[`${c}-${i}`]=1;
 document.getElementById(`qty-${c}-${i}`).textContent="1";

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

renderMenu();
renderCart();

if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js');
}
