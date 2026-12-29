(() => {
  if (window.__acikIzPreorderWhatsAppReady) return;
  window.__acikIzPreorderWhatsAppReady = true;

  // Panggilan ini hanya meminta Edge Function menghantar notifikasi.
  // Token WhatsApp dan nombor penerima kekal di server, bukan dalam browser.
  window.notifyPreorderWhatsApp = async function(orderNo) {
    if (orderNo === null || orderNo === undefined || orderNo === "") return false;
    try {
      const request = db.functions.invoke("notify-preorder-whatsapp", {
        body: { order_no: orderNo }
      });
      const timeout = new Promise((resolve) =>
        setTimeout(() => resolve({ error: new Error("Notification request timed out") }), 8000)
      );
      const result = await Promise.race([request, timeout]);
      if (result.error) throw result.error;
      return result.data?.success === true;
    } catch (error) {
      console.warn("Notifikasi WhatsApp Pra-Tempahan belum berjaya dihantar:", error);
      return false;
    }
  };
})();
