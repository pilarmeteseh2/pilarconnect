// Pengingat iuran tanggal 1-4. Pasang dengan menambahkan BARIS PERTAMA di sw.js Anda:
//   importScripts("notif-sw.js");
const NOTIF_CACHE = "iuran-notif-state", NOTIF_KEY = "https://iuran-notif.invalid/last";

async function iuranReminder() {
  const t = new Date(), day = t.getDate();
  if (day < 1 || day > 4) return;
  const today = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
  const cache = await caches.open(NOTIF_CACHE);
  const last = await cache.match(NOTIF_KEY);
  if (last && (await last.text()) === today) return; // sudah diingatkan hari ini (oleh halaman atau sync sebelumnya)
  await cache.put(NOTIF_KEY, new Response(today));
  const bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][t.getMonth()];
  await self.registration.showNotification("Waktunya bayar iuran " + bulan + " " + t.getFullYear(), {
    body: "Periode pembayaran iuran bulan ini tanggal 1-4. Jangan lupa setor ke koordinator blok Anda.",
    icon: "icon-192.png", badge: "icon-192.png", tag: "iuran-" + today, data: { url: "./" }
  });
}

self.addEventListener("periodicsync", e => { if (e.tag === "iuran-reminder") e.waitUntil(iuranReminder()); });

// Jika kelak memakai push server sungguhan, payload JSON {title, body} akan ditampilkan
self.addEventListener("push", e => {
  let m = { title: "Iuran Pilar", body: "Ada pengingat baru." };
  try { if (e.data) m = Object.assign(m, e.data.json()); } catch (_) {}
  e.waitUntil(self.registration.showNotification(m.title, { body: m.body, icon: "icon-192.png", badge: "icon-192.png" }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if ("focus" in c) return c.focus();
    return clients.openWindow(url);
  }));
});
