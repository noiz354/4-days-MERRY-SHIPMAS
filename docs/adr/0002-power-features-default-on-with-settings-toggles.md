# Power Features Enabled by Default with `/settings` Toggles

All web-compatible heavy technologies in `adopt/*` (on-device YOLO object detection, WebAR 3D spatial overlay, Web Push + VAPID + ntfy bridge, Web Bluetooth device sync, browser Whisper/ML via Transformers.js, and WebGL2 shader ambience) are included in the application and enabled by default, with per-feature toggles in `/settings` so adult **Member**s can disable them on constrained devices. We prefer showcasing the full capability set out of the box rather than hiding features behind opt-in flags during a live hackathon demo.

## Considered Options

- **Default OFF (opt-in in `/settings`)**: Keeps initial memory and bandwidth footprint minimal, but risks hiding standout technical capabilities during judging unless manually enabled first.
- **Exclude heavy technologies altogether**: Reduces build complexity, but leaves validated capabilities in `adopt/*` unused.

## Consequences

- Heavy modules must be isolated and loaded safely so missing hardware/permissions (WebXR, Web Bluetooth, camera, push) or offline conditions degrade cleanly without blocking the **Golden Path**.
- `/settings` owns the master switches and diagnostics for every **Power Feature** and platform capability.
