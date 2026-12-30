(() => {
  if (document.getElementById("acikIzChatToggle")) return;

  const style = document.createElement("style");
  style.textContent = `
    #acikIzChatToggle{position:fixed;right:16px;bottom:18px;z-index:90000;border:2px solid #ffd43b;border-radius:999px;padding:13px 17px;background:#c62828;color:#fff;font-weight:700;box-shadow:0 4px 16px #0004}
    #acikIzChatPanel{position:fixed;right:12px;bottom:78px;z-index:90001;width:min(370px,calc(100vw - 24px));height:min(560px,calc(100dvh - 110px));background:#171717;color:#fff;border:2px solid #ffd43b;border-radius:16px;box-shadow:0 8px 30px #0005;display:none;overflow:hidden;flex-direction:column;font-family:Arial,sans-serif}
    #acikIzChatHead{padding:13px;background:#c62828;border-bottom:2px solid #ffd43b;display:flex;justify-content:space-between;align-items:center}
    #acikIzChatHead strong{color:#ffd43b}
    #acikIzChatClose{background:transparent;color:#fff;padding:4px 8px;font-size:20px}
    #acikIzChatMessages{padding:12px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:9px}
    .acik-chat-bubble{max-width:90%;padding:9px 11px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.45}
    .acik-chat-bot{align-self:flex-start;background:#303030;color:#fff}
    .acik-chat-user{align-self:flex-end;background:#ffd43b;color:#171717}
    #acikIzChatOptions{display:grid;grid-template-columns:1fr;gap:7px;padding:10px 12px;border-top:1px solid #444}
    .acik-chat-option{width:100%;text-align:left;padding:10px 12px;border:1px solid #ffd43b;border-radius:9px;background:#292929;color:#fff;font-size:13px;font-weight:700}
    .acik-chat-option:active{background:#4a3d12}
    .acik-chat-cta{display:block;width:100%;margin-top:8px;padding:11px 12px;border:2px solid #ffd43b;border-radius:10px;background:#c62828;color:#fff;font-size:14px;font-weight:700;text-align:center}
    #acikIzChatForm{display:flex;gap:7px;padding:10px;border-top:1px solid #444}
    #acikIzChatInput{min-width:0;flex:1;padding:11px;border-radius:9px;border:1px solid #777;font-size:14px}
    #acikIzChatSend{padding:10px 13px;background:#ffd43b;color:#171717}
    #acikIzChatSend:disabled{opacity:.55}
    #acikIzChatHint{padding:0 12px 8px;color:#bbb;font-size:11px}
  `;
  document.head.appendChild(style);

  const toggle = document.createElement("button");
  toggle.id = "acikIzChatToggle";
  toggle.type = "button";
  toggle.textContent = "💬 Tanya Acik Iz";

  const panel = document.createElement("section");
  panel.id = "acikIzChatPanel";
  panel.setAttribute("aria-label", "Chatbot Acik Iz");
  panel.innerHTML = `
    <div id="acikIzChatHead"><strong>🤖 AcikBot</strong><button id="acikIzChatClose" type="button" aria-label="Tutup">×</button></div>
    <div id="acikIzChatMessages" aria-live="polite"></div>
    <div id="acikIzChatOptions">
      <button class="acik-chat-option" type="button" data-question="Boss nak semak status order">📦 Boss Nak Semak Status Order</button>
      <button class="acik-chat-option" type="button" data-question="Boss nak tanya menu dan harga">🍜 Boss Nak Tanya Menu &amp; Harga</button>
      <button class="acik-chat-option" type="button" data-question="Boss nak tanya promosi">🎁 Boss Nak Tanya Promosi</button>
      <button class="acik-chat-option" type="button" data-question="Boss nak tanya waktu operasi">🕒 Boss Nak Tanya Waktu Operasi</button>
    </div>
    <div id="acikIzChatHint">Pilih soalan di atas atau taip pertanyaan Boss.</div>
    <form id="acikIzChatForm">
      <input id="acikIzChatInput" type="text" maxlength="1200" placeholder="Tulis soalan..." autocomplete="off">
      <button id="acikIzChatSend" type="submit">Hantar</button>
    </form>
  `;
  document.body.append(toggle, panel);

  const messagesBox = panel.querySelector("#acikIzChatMessages");
  const form = panel.querySelector("#acikIzChatForm");
  const input = panel.querySelector("#acikIzChatInput");
  const send = panel.querySelector("#acikIzChatSend");
  const history = [];

  function addBubble(text, who) {
    const bubble = document.createElement("div");
    bubble.className = "acik-chat-bubble " + (who === "user" ? "acik-chat-user" : "acik-chat-bot");
    bubble.textContent = text;
    messagesBox.appendChild(bubble);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return bubble;
  }

  function openPreorderForm() {
    const preorderButton = document.getElementById("preorderMode");
    const preorderPanel = document.getElementById("preorderModule");
    if (!preorderButton || !preorderPanel) {
      addBubble("Maaf Boss, borang Pra-Tempahan belum dapat dibuka. Sila refresh halaman Order dan cuba lagi.", "assistant");
      return;
    }
    panel.style.display = "none";
    toggle.style.display = "block";
    preorderButton.click();
    preorderPanel.scrollIntoView({behavior:"smooth", block:"center"});
  }

  function addPreorderAction(message) {
    const bubble = addBubble(message, "assistant");
    history.push({role:"assistant",content:message});
    const button = document.createElement("button");
    button.type = "button";
    button.className = "acik-chat-cta";
    button.textContent = "📦 Buka Borang Pra-Tempahan";
    button.addEventListener("click", openPreorderForm);
    bubble.appendChild(button);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function formatOperatingHours(settings) {
    const hours = settings?.operating_hours;
    if (!hours || typeof hours !== "object") return "";
    const days = [
      ["monday","Isnin"],["tuesday","Selasa"],["wednesday","Rabu"],
      ["thursday","Khamis"],["friday","Jumaat"],["saturday","Sabtu"],["sunday","Ahad"]
    ];
    return days.map(([key,label]) => {
      const slots = hours[key];
      if (!Array.isArray(slots) || !slots.length) return label + ": Tutup";
      const ranges = slots.map(slot => {
        const start = slot.open || slot.start || slot.from;
        const end = slot.close || slot.end || slot.to;
        if (!start || !end) return "";
        return String(start).slice(0,5) + "–" + String(end).slice(0,5);
      }).filter(Boolean);
      return label + ": " + (ranges.length ? ranges.join(", ") : "Tutup");
    }).join("\n");
  }

  function isPositivePreorderReply(question) {
    const lastAssistant = [...history].reverse().find(item => item.role === "assistant");
    if (!lastAssistant || !/pra[- ]?tempahan|pre[- ]?order/i.test(lastAssistant.content)) return false;
    return /^(saya nak|nak buat|boleh buatkan|nak|ya|ye|yup|boleh|setuju|ok|okay|teruskan|buatkan|naklah|mahu)([.!\s,?]|$)/i.test(question.trim());
  }

  let awaitingTrackingNumber = false;

  async function replyWithOrderStatus(receipt) {
    try {
      const { data, error } = await db.rpc("track_order", { p_order_no: receipt });
      if (error) throw error;
      const order = data && data[0] ? data[0] : null;
      if (!order) {
        addBubble("Maaf Boss, nombor resit itu tak dijumpai. Semak 12 digit nombor resit dan cuba lagi.", "assistant");
        return;
      }
      const status = String(order.status || "BARU").toUpperCase();
      const labels = {
        BARU: "Order baru diterima",
        DITERIMA: "Order telah diterima oleh kedai",
        PREPARING: "Order sedang dimasak",
        READY: "Order sudah siap",
        OTW: "Order sedang dalam perjalanan",
        SELESAI: "Order telah selesai"
      };
      const type = String(order.order_type || "").toLowerCase().includes("delivery") ? "Delivery" : "Pickup";
      addBubble(
        "📦 Status pesanan Boss\n" +
        "No. Resit: #" + order.order_no + "\n" +
        "Jenis: " + type + "\n" +
        "Status: " + (labels[status] || status) + "\n\n" +
        (status === "SELESAI" ? "Terima kasih Boss! ❤️" : "Untuk semak perkembangan terbaru, taip nombor resit ini semula."),
        "assistant"
      );
    } catch (error) {
      console.error("AcikBot tracking:", error);
      addBubble("Maaf Boss, semakan status terganggu. Cuba lagi sebentar.", "assistant");
    }
  }

  let welcomeShown = false;
  async function showWelcome() {
    if (welcomeShown) return;
    welcomeShown = true;
    try {
      const {data,error} = await db.from("store_settings")
        .select("operating_hours,special_close,special_close_message").eq("id",1).maybeSingle();
      if (error) throw error;
      const parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",weekday:"long",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
      const values = Object.fromEntries(parts.map(part=>[part.type,part.value]));
      const day = String(values.weekday||"").toLowerCase();
      const minutes = Number(values.hour)*60+Number(values.minute);
      const slots = data?.operating_hours?.[day] || [];
      const open = !data?.special_close && Array.isArray(slots) && slots.some(slot=>{
        const toMin=value=>{if(!value)return null;const p=String(value).split(":").map(Number);return p.length>=2?p[0]*60+p[1]:null;};
        const start=toMin(slot.open || slot.start || slot.from);
        const end=toMin(slot.close || slot.end || slot.to);
        if(start===null||end===null)return false;
        return end < start ? minutes>=start || minutes<=end : minutes>=start && minutes<=end;
      });
      if (!open) {
        const schedule = formatOperatingHours(data);
        const special = data?.special_close
          ? "\n" + (data.special_close_message || "Kedai ditutup khas buat masa ini.")
          : "";
        addPreorderAction(
          "Maaf Boss, kedai sedang tutup.\n\nWaktu operasi Acik Iz:\n" +
          (schedule || "Sila rujuk waktu operasi yang dipaparkan pada halaman Order.") +
          special +
          "\n\nBoss boleh buat Pra-Tempahan untuk pickup. Tekan butang di bawah dan pilih menu serta slot pickup yang tersedia."
        );
      } else {
        addBubble("Hai Boss! 😊 Selamat datang. Nak AcikBot bantu apa?", "assistant");
      }
    } catch (error) {
      console.warn("Status kedai AcikBot:", error);
      addBubble("Hai Boss! 😊 Nak AcikBot bantu apa?", "assistant");
    }
  }

  toggle.addEventListener("click", () => {
    panel.style.display = "flex";
    toggle.style.display = "none";
    showWelcome();
  });

  panel.querySelector("#acikIzChatClose").addEventListener("click", () => {
    panel.style.display = "none";
    toggle.style.display = "block";
  });

  async function askBot(question) {
    if (!question || send.disabled) return;
    addBubble(question, "user");

    const receiptDigits = question.replace(/\D/g, "");
    const asksTracking = /semak.*status|status.*order|jejak.*order|track.*order/i.test(question);

    const quickOtherTopic = /nak tanya menu|nak tanya promosi|nak tanya waktu operasi/i.test(question);
    const cancelTracking = /^(batal|cancel|keluar)$/i.test(question.trim());

    if (awaitingTrackingNumber && (cancelTracking || quickOtherTopic)) {
      awaitingTrackingNumber = false;
      if (cancelTracking) {
        addBubble("Baik Boss, semakan dibatalkan. Boss boleh pilih soalan lain.", "assistant");
        input.value = "";
        return;
      }
    }

    if (awaitingTrackingNumber) {
      const exactReceipt = question.trim().replace(/[#\\s-]/g, "");
      if (!/^\\d{12}$/.test(exactReceipt)) {
        addBubble("Boss, masukkan nombor resit 12 digit sahaja ya. Contoh: 123456789012.", "assistant");
        input.value = "";
        return;
      }
      awaitingTrackingNumber = false;
      input.value = "";
      await replyWithOrderStatus(exactReceipt);
      return;
    }

    if (/^[#\\s-]*\\d{12}[#\\s-]*$/.test(question.trim())) {
      input.value = "";
      await replyWithOrderStatus(question.replace(/\\D/g, ""));
      return;
    }

    if (asksTracking && receiptDigits.length !== 12) {
      awaitingTrackingNumber = true;
      addBubble("Boleh Boss. Masukkan nombor resit 12 digit sahaja untuk AcikBot semak status pesanan.", "assistant");
      input.value = "";
      return;
    }

    if (asksTracking && receiptDigits.length === 12) {
      input.value = "";
      await replyWithOrderStatus(receiptDigits);
      return;
    }

    if (isPositivePreorderReply(question)) {
      history.push({role:"user",content:question});
      addPreorderAction("Boleh Boss! AcikBot bawa Boss terus ke borang Pra-Tempahan. Boss pilih menu, tarikh dan slot pickup yang tersedia.");
      input.value = "";
      return;
    }
    history.push({ role: "user", content: question });
    while (history.length > 10) history.shift();
    input.value = "";
    send.disabled = true;
    panel.querySelectorAll(".acik-chat-option").forEach(button => button.disabled = true);
    send.textContent = "...";

    try {
      const { data, error } = await db.functions.invoke("acik-iz-chatbot", {
        body: { messages: history }
      });
      if (error) throw error;
      if (!data || typeof data.reply !== "string") throw new Error("Jawapan chatbot tidak sah.");
      const reply = String(data.reply).trim().slice(0, 1200);
      if (!reply) throw new Error("Jawapan chatbot kosong.");
      history.push({ role: "assistant", content: reply });
      while (history.length > 10) history.shift();
      addBubble(reply, "assistant");
    } catch (error) {
      console.error("Chatbot Acik Iz:", error);
      const status = error?.context?.status;
      addBubble(
        status === 429
          ? "Had penggunaan AcikBot telah dicapai. Cuba semula sebentar lagi ya Boss."
          : "Maaf Boss, AcikBot tak dapat menjawab sekarang. Cuba lagi sebentar atau teruskan melalui aplikasi Order.",
        "assistant"
      );
      if (history[history.length - 1]?.role === "user") history.pop();
    } finally {
      send.disabled = false;
      panel.querySelectorAll(".acik-chat-option").forEach(button => button.disabled = false);
      send.textContent = "Hantar";
    }
  }

  panel.querySelectorAll(".acik-chat-option").forEach(button => {
    button.addEventListener("click", () => askBot(button.dataset.question || ""));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    askBot(input.value.trim());
  });
})();
