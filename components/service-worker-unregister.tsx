'use client';

import { useEffect } from 'react';

/**
 * Component to unregister any existing service workers
 * This runs once to clean up the old offline functionality
 */
export function ServiceWorkerUnregister() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister().then((success) => {
            if (success) {
              console.log('[PWA] Service worker unregistered successfully');
            }
          });
        }
      });

      // Clear all caches
      if ('caches' in window) {
        caches.keys().then((cacheNames) => {
          cacheNames.forEach((cacheName) => {
            caches.delete(cacheName);
            console.log('[PWA] Cache deleted:', cacheName);
          });
        });
      }
    }
  }, []);

  return null;
}
