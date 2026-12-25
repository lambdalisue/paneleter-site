---
title: Snapshots
description: How Paneleter remembers where windows are, and how to save and restore arrangements by name.
---

A snapshot records the layout of each display and the panel of each window.

## The latest one

Paneleter saves the current arrangement every two seconds and restores it when it starts. Quit it, update it or start it again, and the windows still open go back to their panels.

Under **General** in the settings window, choose another snapshot to restore, or none, and how often to save.

## Named ones

Save and restore arrangements on the **Snapshots** page of the settings window, or with:

```sh
paneleter snapshot save work
paneleter snapshot restore work
```

Names use letters, digits, `-` and `_`.

## What it can bring back

A snapshot recognises the windows that were open when it was saved. It does not start applications, and a window opened after its application was restarted is a new window to it. To place windows by application or title instead, write [window rules](/docs/rules/).

[Placement recovery](/docs/reference/recovery/) says exactly what is matched and where the files are.
