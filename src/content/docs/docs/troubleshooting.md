---
title: Troubleshooting
description: What to check when Paneleter does not start, does not move windows or does not react to hotkeys.
---

Start with:

```sh
paneleter doctor
```

It checks the settings files, tells where they are, whether Paneleter is running and whether it has the Accessibility permission.

## macOS refuses to open the app

If you [unpacked it by hand](/docs/install/#by-hand), the download is still quarantined; Homebrew clears that by itself. Clear it with:

```sh
xattr -dr com.apple.quarantine ~/Applications/Paneleter.app
```

## Windows do not move

Turn on Paneleter in System Settings, under Privacy & Security, Accessibility. The menu bar item says so when the permission is missing. If the item looks dimmed, Paneleter is paused: choose **Resume Paneleter** in its menu.

A release you installed keeps the permission. An app you built with a different signature needs it again.

## Hotkeys do nothing

Without `hotkeys.toml` there are none. Create the starter files, which keeps the ones you have:

```sh
paneleter config init
```

If only some hotkeys fail, macOS or another application may already use them. The log names them.

## A window I drag jumps to another place

With Option held, macOS tiles windows itself when you drag them by the title bar. Turn that off in System Settings, under Desktop & Dock, or drag from inside the window.

## Look at the log

The app writes its log to `~/Library/Logs/Paneleter/paneleter.log`. Started with `paneleter daemon` in a terminal, it logs there instead.

## Report a problem

[Open an issue](https://github.com/lambdalisue/paneleter/issues) with the version from the **About** page and what the log says. Issues are public, so look through the log before you paste it.
