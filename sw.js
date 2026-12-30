// KINGSTICKERLINE Service Worker v10.6.0 — Real Off-Site Web Push Notifications
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {
    title: "KINGSTICKERLINE",
    body: "มีการอัปเดตใหม่จากร้านครับ",
    url: "./",
    action: "orders",
    tag: "ks-push-" + Date.now()
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        data = Object.assign(data, parsed);
      }
    }
  } catch (e) {
    try {
      const txt = event.data ? event.data.text() : "";
      if (txt) data.body = txt;
    } catch (_) {}
  }

  const iconUrl = new URL("./favicon.png", self.registration.scope).href;
  const options = {
    body: String(data.body || ""),
    icon: data.icon || iconUrl,
    badge: data.badge || iconUrl,
    tag: String(data.tag || "ks-notif"),
    renotify: true,
    requireInteraction: Boolean(data.urgent),
    vibrate: data.urgent ? [220, 90, 220, 90, 280] : [160, 70, 160],
    data: {
      url: data.url || new URL("./", self.registration.scope).href,
      action: data.action || "orders",
      orderId: data.orderId || ""
    }
  };

  event.waitUntil(self.registration.showNotification(String(data.title || "KINGSTICKERLINE"), options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const d = (event.notification && event.notification.data) || {};
  const action = d.action || "orders";
  const orderId = d.orderId || "";
  const baseUrl = new URL("./", self.registration.scope).href;
  const targetUrl = baseUrl + "?open=" + encodeURIComponent(action) + (orderId ? ("&oid=" + encodeURIComponent(orderId)) : "");

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          try {
            client.postMessage({ type: "KS_PUSH_CLICK", action, orderId });
          } catch (_) {}
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
