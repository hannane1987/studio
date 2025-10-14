
import { initializeApp, getApps, App } from 'firebase-admin/app';

let app: App;

export function getFirebaseAdminApp() {
  if (app) {
    return app;
  }
  const apps = getApps();
  if (apps.length > 0) {
    app = apps[0] as App;
    return app;
  }
  app = initializeApp();
  return app;
}
