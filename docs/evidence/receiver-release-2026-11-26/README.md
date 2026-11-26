# Mac receiver 1.1.2 — November 26, 2026

Mac receiver 1.1.2 (build 7). The menu bar popover now stays closed after a click outside it; before, re-anchoring during the close animation reopened it and took focus. Windows/Linux preview stays at 0.2.0.

Source: `main` at `f1ab445` plus the popover fix and version bump in this commit.

## Build

Built and signed locally with Developer ID profile `PTQ96A4K5H` (universal arm64 + x86_64) from the `thumble-release` keychain. The HID self-test passed. App notarization `9eec032f-ec58-4abd-a6a8-caadaa3db6f8` and DMG notarization `797f57e2-a806-4d7b-8187-ca0c7ae2bff6` were accepted and stapled, and both assess as Notarized Developer ID.

- `Thumble-Receiver-1.1.2.dmg`, 2,728,730 bytes, `ba8b670c0ff61ab6a50d3bf1164980ae5a7e5adfaf3dfc56fa4272a818cad27a`

## Publication

Uploaded the DMG and its `.sha256` to R2 `pocketpad-releases/macos/receiver/`; download Worker version `d48ce929-fe10-42f8-9332-8de835e85add`. `/downloads/receiver-latest.dmg` redirects to 1.1.2; the DMG downloaded through thumble.io matches the published checksum and passes Gatekeeper; 1.1.1 remains available. Website deploys to Pages `pocketpad-site` from the `main` push.

Not verified here: the popover fix by hand on a physical Mac, or real-game play with 1.1.2.
