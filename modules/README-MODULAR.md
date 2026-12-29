# Acik Iz Order — modular draft

Source baseline app.js SHA 86c4e3d4440ffe219f1ad0da0dd4ed4bc6e6ad28. Prepared on branch modular-draft-2026-12-29; default branch and live PWA are unchanged.

Script order: order-core.js, order-store-hours.js, order-menu.js, order-cart.js, order-checkout.js, order-tracking.js. Load as classic scripts in this order. Do not load app.js alongside these modules.

Before installation, reconcile the old receipt-number + phone tracking UI with the approved receipt-number-only flow; preserve the approved add-to-cart popup actions (Ke Checkout / Sambung Order); preserve cart and checkout protections; match server pricing and two-promo RPC to Sidi's final SQL; run browser tests for operating hours, menu OFF, phone re-read, disabled buttons and errors. No SQL, default-branch edits, or deployment changes were made.
