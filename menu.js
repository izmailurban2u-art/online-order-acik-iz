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



