// Modul Acik Iz — store
// Fungsi asal dipindahkan sepenuhnya; globals dikekalkan dalam app.js.

function isControlOn(key){
 if(!key) return true;
 if(!(key in menuControlStatus)) return true;
 return menuControlStatus[key]===true;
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
