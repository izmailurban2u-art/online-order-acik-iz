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

