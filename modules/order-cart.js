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
