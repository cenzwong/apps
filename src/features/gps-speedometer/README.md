# GPS Speedometer and Telemetry

The original `/tools/tools/gps-speedometer/` PWA remains available at that exact URL for existing installs. The migrated React application is `src/features/gps-speedometer/` at `/apps/gps-speedometer/`; its manifest and worker are served from `public/gps-speedometer/` under the app route.

The new app preserves the speed, distance, heading and motion dashboard, trip controls, settings and `?demo=true` simulation. The existing `gps_speedometer_settings_v1` local-storage key and value format are retained. The service worker now caches only same-origin GET responses and deletes only older caches with the `cenz-apps-gps-speedometer-` prefix, so it cannot clear unrelated apps' caches.

GPS and motion use browser/device sensors; location permission, secure-context behavior, wake lock and sensor accuracy depend on the device and browser. The manifest and worker were served live and the worker was verified controlling the app scope in the recorded browser check. Real sensor use, physical-device permissions and offline startup on a device remain unverified.
