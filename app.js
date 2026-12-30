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




























































































































































































































































































































































let addToCartPopup=null;





























































































































































































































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
