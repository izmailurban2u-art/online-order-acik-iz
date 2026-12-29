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
   p_promo_code:promoCode||null
  });

  if(error) throw error;

  if(!data||data.success!==true){
   throw new Error("Pesanan tidak berjaya disimpan.");
  }

  const lines=cart.map((x,i)=>
   `${i+1}. ${x.name} × ${x.qty||1}${x.choice?" ("+x.choice+")":""}${x.addons.length?" + "+x.addons.join(", "):""} - RM${itemTotal(x).toFixed(2)}`
  ).join("\n");

  const msg=`Assalamualaikum Acik Iz, saya nak buat pesanan:
Nama: ${customerName}
Telefon: ${finalPhone}
Jenis pesanan: ${orderType}${orderType==="Delivery"?"\nAlamat: "+address:""}
${lines}
Jumlah asal: RM${Number(data.subtotal).toFixed(2)}
${Number(data.discount)>0?"Kod promosi: "+promoCode+"\nDiskaun: -RM"+Number(data.discount).toFixed(2)+"\n":""}Jumlah perlu dibayar: RM${Number(data.total).toFixed(2)}${note?"\nNota: "+note:""}`;

  button.textContent="Pesanan disimpan!";

  alert("Pesanan berjaya direkodkan dalam Kedai. WhatsApp akan dibuka sekarang.");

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
