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
   <p>Masukkan nombor resit dan telefon yang digunakan semasa order.</p>
   <form id="trackForm">
    <input id="trackNo" type="text" placeholder="Nombor resit, contoh #023" required style="width:100%;padding:12px;margin-bottom:10px;box-sizing:border-box;">
    <input id="trackPhone" type="tel" placeholder="Nombor telefon" required style="width:100%;padding:12px;margin-bottom:10px;box-sizing:border-box;">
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

 async function check(receipt,phone,mySession,found){
  // Jimat data bila skrin tertutup
  if(found&&document.hidden){
   timer=setTimeout(()=>check(receipt,phone,mySession,true),15000);
   return;
  }

  let order=null;
  let failed=false;

  try{
   const {data,error}=await db.rpc("track_order",{p_order_no:receipt,p_phone:phone});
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

  timer=setTimeout(()=>check(receipt,phone,mySession,true),15000);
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
  check($("trackNo").value.trim(),$("trackPhone").value.trim(),session,false);
 };
})();
