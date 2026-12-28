// Install only at each authorised repo root; no fetch interception, no cache writes.
self.addEventListener('push',event=>{event.waitUntil(self.registration.showNotification('NightFrame Studio',{body:'你訂閱的內容有更新，或這是你要求的通知測試。',tag:'nightframe-update',data:{path:self.registration.scope}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.openWindow(self.registration.scope))});
