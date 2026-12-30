self.addEventListener("push", (event) => {
  if (!event.data) return;
  const { title, body, tag, path } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, { body, tag, data: { path } }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(
    event.notification.data?.path || "/",
    self.location.origin,
  );
  if (
    url.origin === self.location.origin &&
    url.pathname.startsWith("/berita/")
  )
    event.waitUntil(self.clients.openWindow(url.href));
});
