self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.path, self.location.origin);
  if (
    url.origin !== self.location.origin ||
    !url.pathname.startsWith("/berita/")
  )
    return;
  event.waitUntil(self.clients.openWindow(url.href));
});
