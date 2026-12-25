---
title: Window rules
description: Send windows to panels by application, title, size and other attributes.
---

A window rule names windows by what they are and says which panel they go to. Add rules on the **Window rules** page of the settings window, which shows the windows each rule matches, or in `rules.toml`:

```toml
version = 1

[[display_rules]]
name = "desk"
match = [{ field = "name", equals = "DELL U4025QW" }]
layouts = ["wide", "wide-center"]

[[window_rules]]
name = "documentation"
match = [
  { field = "application.identifier", equals = "com.apple.Safari" },
  { field = "title", regex = 'Documentation|Reference' },
]
display = "desk"
panel = 2
```

Every condition must match. `display` is the name of a display rule in the same file, and that rule must match exactly one connected display.

The first rule that matches a window decides where it goes.

## Apply them

Rules place windows when you ask:

```sh
paneleter rules apply
```

To apply them each time Paneleter starts as well, turn that on under **General**, or set `apply_rules = true` in `config.toml`.

They act on windows that are open. They do not start applications, and they do not place a window by themselves when it opens later.

Display rules are different: they always apply, and again when you save the file or connect a display.

## More conditions

Conditions can compare text, a pattern, a number or a range, on the title, application, position and size of a window and on what macOS reports about it. [Placement rules](/docs/reference/rules/) lists every attribute and comparison, and [macOS rule metadata](/docs/reference/rule-metadata-macos/) the ones only macOS has.
