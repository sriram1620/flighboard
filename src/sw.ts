/// <reference lib="webworker" />
import { precacheAndRoute } from "workbox-precaching";

declare let self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Handles pushes sent by the send-reminders Supabase Edge Function.
self.addEventListener("push", (event) => {
  let payload: { title?: string; body?: string } = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: "Flight Board", body: event.data ? event.data.text() : "You have an update." };
  }
  const title = payload.title || "Flight Board";
  const options: NotificationOptions = {
    body: payload.body || "",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clientList) => {
      if (clientList.length > 0) return clientList[0].focus();
      return self.clients.openWindow("/");
    })
  );
});
