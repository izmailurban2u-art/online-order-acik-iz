(() => {
  if (window.__acikIzPreorderInstalled) return;
  window.__acikIzPreorderInstalled = true;

  const cartSection = document.querySelector(".cart");
  const orderType = document.getElementById("orderType");
  const address = document.getElementById("deliveryAddress");
  const checkoutButton = document.getElementById("checkoutButton");
  if (!cartSection || !orderType || !address || !checkoutButton) return;

  const box = document.createElement("section");
  box.id = "preorderModule";
  box.style.cssText = "margin:14px 0;padding:13px;border:1px solid #ffd43b;border-radius:10px;background:#292929;";
  box.innerHTML = `
    <strong style="color:#ffd43b;">🗓️ Jenis Pesanan</strong>
    <div style="display:flex;gap:8px;margin:10px 0;flex-wrap:wrap;">
      <button type="button" id="normalOrderMode" style="flex:1;background:#555;">Pesanan Biasa</button>
      <button type="button" id="preorderMode" style="flex:1;background:#c62828;">Pra-Tempahan</button>
    </div>
    <div id="preorderFields" hidden>
      <p style="font-size:13px;line-height:1.5;margin:8px 0;color:#fff;">Ambil sendiri sahaja. Pilih tarikh dan masa pickup. Slot bermula 8:00 malam, setiap 30 minit.</p>
      <label for="preorderDate" style="display:block;color:#fff;">Tarikh pickup</label>
      <input id="preorderDate" type="date" style="width:100%;padding:11px;margin:6px 0 10px;border-radius:8px;">
      <label for="preorderTime" style="display:block;color:#fff;">Masa pickup</label>
      <select id="preorderTime" style="width:100%;padding:11px;margin:6px 0;border-radius:8px;"></select>
      <p id="preorderHint" style="font-size:12px;color:#ffd43b;margin:8px 0 0;" aria-live="polite"></p>
    </div>`;
  orderType.parentNode.insertBefore(box, orderType);
  const fields = box.querySelector("#preorderFields");
  const dateInput = box.querySelector("#preorderDate");
  const timeSelect = box.querySelector("#preorderTime");
  const hint = box.querySelector("#preorderHint");
  const normalBtn = box.querySelector("#normalOrderMode");
  const preorderBtn = box.querySelector("#preorderMode");
  let isPreorder = false;
  let storeSettings = null;
  window.__acikIzPreorderMode = false;
  window.__acikIzPreorderAllowed = false;

  function klDate(value = new Date()) {
    return new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Kuala_Lumpur",year:"numeric",month:"2-digit",day:"2-digit"}).format(value);
  }
  function dayKey(dateValue) {
    return new Intl.DateTimeFormat("en-US", {timeZone:"UTC",weekday:"long"}).format(new Date(dateValue+"T12:00:00Z")).toLowerCase();
  }
  function toMinutes(value) {
    if (!value) return null;
    const parts = String(value).split(":").map(Number);
    return parts.length >= 2 && parts.every(Number.isFinite) ? parts[0]*60+parts[1] : null;
  }
  function slotAllowed(dateValue, startMinutes) {
    if (!storeSettings || storeSettings.special_close) return false;
    const day = dayKey(dateValue);
    if (day === "sunday") return false;
    const slots = storeSettings.operating_hours?.[day];
    if (!Array.isArray(slots)) return false;
    const endMinutes = startMinutes + 30;
    return slots.some(slot => {
      const open = toMinutes(slot.open), close = toMinutes(slot.close);
      return open !== null && close !== null && open <= startMinutes &&
        (close >= endMinutes || close === 1439);
    });
  }
  function refreshSlots() {
    const dateValue = dateInput.value;
    timeSelect.innerHTML = "";
    if (!dateValue || !storeSettings) {
      hint.textContent = "Sedang menyemak slot pickup...";
      return;
    }
    const today = klDate();
    const nowParts = new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date()).split(":").map(Number);
    const nowMinutes = nowParts[0]*60+nowParts[1];
    const options = [];
    for (let mins=20*60; mins<=23*60+30; mins+=30) {
      if (dateValue === today && mins <= nowMinutes) continue;
      if (slotAllowed(dateValue, mins)) options.push(mins);
    }
    if (!options.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Tiada slot tersedia untuk tarikh ini";
      timeSelect.appendChild(option);
      hint.textContent = storeSettings.special_close
        ? (storeSettings.special_close_message || "Kedai ditutup khas. Pra-Tempahan tidak tersedia.")
        : "Tiada slot pickup 8:00 malam ke atas mengikut waktu operasi.";
      return;
    }
    options.forEach(mins => {
      const hh = String(Math.floor(mins/60)).padStart(2,"0");
      const mm = String(mins%60).padStart(2,"0");
      const option = document.createElement("option");
      option.value = hh+":"+mm;
      option.textContent = hh+":"+mm;
      timeSelect.appendChild(option);
    });
    hint.textContent = "Slot tersedia: "+options.length+". Masa akhir disahkan sekali lagi oleh sistem.";
  }
  async function loadSettings() {
    const {data,error} = await db.from("store_settings")
      .select("operating_hours,special_close,special_close_message").eq("id",1).maybeSingle();
    if (error || !data) {
      storeSettings = null;
      window.__acikIzPreorderAllowed = false;
      hint.textContent = "Gagal menyemak waktu operasi. Cuba lagi.";
      if (typeof updateStoreStatusUI === "function") updateStoreStatusUI();
      return;
    }
    storeSettings = data;
    window.__acikIzPreorderAllowed = data.special_close !== true;
    refreshSlots();
    if (typeof updateStoreStatusUI === "function") updateStoreStatusUI();
  }
  function setMode(preorder) {
    isPreorder = preorder;
    window.__acikIzPreorderMode = preorder;
    if (!preorder) window.__acikIzPreorderAllowed = false;
    fields.hidden = !preorder;
    normalBtn.style.background = preorder ? "#555" : "#c62828";
    preorderBtn.style.background = preorder ? "#c62828" : "#555";
    orderType.value = "Pickup";
    orderType.disabled = preorder;
    orderType.style.display = preorder ? "none" : "";
    const typeLabel = orderType.previousElementSibling;
    if (typeLabel && typeLabel.tagName === "LABEL") typeLabel.style.display = preorder ? "none" : "";
    address.style.display = preorder ? "none" : "";
    checkoutButton.textContent = preorder ? "Hantar Pra-Tempahan melalui WhatsApp" : "Hantar pesanan melalui WhatsApp";
    if (typeof updateStoreStatusUI === "function") updateStoreStatusUI();
    if (preorder) loadSettings();
  }
  normalBtn.addEventListener("click", () => setMode(false));
  preorderBtn.addEventListener("click", () => setMode(true));
  dateInput.min = klDate();
  dateInput.max = klDate();
  dateInput.value = klDate();
  dateInput.disabled = true;
  dateInput.addEventListener("change", refreshSlots);
  timeSelect.addEventListener("focus", refreshSlots);
  setMode(false);

  const normalCheckout = window.checkout;
  window.checkout = async function() {
    if (!isPreorder) return normalCheckout();
    if (!cart || !cart.length) { alert("Troli masih kosong."); return; }
    const button = checkoutButton;
    button.disabled = true;
    button.textContent = "Menyemak Pra-Tempahan...";
    try {
      if (!storeSettings) await loadSettings();
      if (!storeSettings) throw new Error("Waktu operasi belum dapat disemak. Cuba lagi.");
      if (storeSettings.special_close) throw new Error(storeSettings.special_close_message || "Kedai ditutup khas. Pra-Tempahan tidak tersedia.");
      const customerName = document.getElementById("customerName").value.trim();
      if (!customerName) throw new Error("Sila isi nama pelanggan.");
      if (!validateCustomerPhone()) throw new Error("Sila masukkan nombor telefon yang sah.");
      const customerPhone = document.getElementById("customerPhone").value.trim();
      const dateValue = dateInput.value;
      const timeValue = timeSelect.value;
      if (!dateValue || !timeValue || !slotAllowed(dateValue, toMinutes(timeValue))) throw new Error("Sila pilih slot pickup yang tersedia.");
      const pickupAt = new Date(dateValue+"T"+timeValue+":00+08:00");
      if (pickupAt.getTime() <= Date.now()) throw new Error("Masa pickup mesti pada masa akan datang.");
      const unavailable = cart.filter(item => item.controlKey && !isControlOn(item.controlKey));
      if (unavailable.length) throw new Error("Menu tidak tersedia: "+unavailable.map(item=>item.name).join(", "));
      const orderItems = cart.map(item => ({
        name:item.name, price:item.price, choice:item.choice, addons:item.addons,
        quantity:item.qty||1, item_total:itemTotal(item)
      }));
      const note = document.getElementById("orderNote").value.trim();
      const promoCode = document.getElementById("promoCode")?.value.trim().toUpperCase() || "";
      const focPromoCode = document.getElementById("focPromoCode")?.value.trim().toUpperCase() || "";
      button.textContent = "Menyimpan Pra-Tempahan...";
      const {data,error} = await db.rpc("place_preorder_with_promo", {
        p_customer_name:customerName,
        p_customer_phone:customerPhone,
        p_order_items:orderItems,
        p_notes:note,
        p_discount_code:promoCode||null,
        p_foc_code:focPromoCode||null,
        p_pickup_at:pickupAt.toISOString()
      });
      if (error) throw error;
      if (!data || data.success !== true) throw new Error("Pra-Tempahan tidak berjaya disimpan.");
      const lines = cart.map((item,i) =>
        (i+1)+". "+item.name+" × "+(item.qty||1)+(item.choice?" ("+item.choice+")":"")+
        (item.addons.length?" + "+item.addons.join(", "):"")+" - RM"+itemTotal(item).toFixed(2)
      ).join("\n");
      const receipt = "#"+String(data.order_no||"").padStart(3,"0");
      const message = "Assalamualaikum Acik Iz, saya nak buat PRA-TEMPAHAN.\nNo. Pesanan: "+receipt+
        "\nNama: "+customerName+"\nTelefon: "+customerPhone+"\nPickup: "+dateValue+" "+timeValue+
        "\n"+lines+(data.reward_item?"\n🎁 Item FOC: "+data.reward_item.name+(data.reward_item.choice?" ("+data.reward_item.choice+")":"")+" × "+data.reward_item.quantity+" - RM0.00":"")+(Number(data.discount)>0?"\nKod diskaun: "+(data.discount_code||promoCode)+"\nDiskaun: -RM"+Number(data.discount).toFixed(2):"")+(data.foc_code?"\nKod FOC: "+data.foc_code:"")+"\nJumlah asal: RM"+Number(data.subtotal).toFixed(2)+"\nJumlah: RM"+Number(data.total).toFixed(2)+(note?"\nNota: "+note:"");
      button.textContent = "Pra-Tempahan disimpan!";
      alert("Pra-Tempahan "+receipt+" berjaya direkodkan. WhatsApp akan dibuka sekarang.");
      location.href = "https://wa.me/60122854147?text="+encodeURIComponent(message);
    } catch (error) {
      console.error("Pra-Tempahan:", error);
      alert(error.message || "Pra-Tempahan gagal disimpan. Cuba lagi.");
    } finally {
      button.disabled = false;
      button.textContent = isPreorder ? "Hantar Pra-Tempahan melalui WhatsApp" : "Hantar pesanan melalui WhatsApp";
    }
  };
})();