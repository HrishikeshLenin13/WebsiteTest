# November implementation improvements

`suggestForeground(foreground, background, target)` finds the minimum RGB-distance passing candidate along two quantized black/white blend paths. It keeps already-passing colors and returns `null` when that target cannot be reached with the background fixed. This is not a perceptual nearest-color guarantee and does not change the workbench UI.

## Workbench integration

The Adjust text to target button applies the bounded blend suggestion to the selected AA/AAA target, updates the preview/CSS/persistence/share state and reports unreachable fixed-background targets without modifying colors. Its feedback is exposed through a polite status region. The existing black/white suggestion remains available.
