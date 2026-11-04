# November implementation improvements

`suggestForeground(foreground, background, target)` finds the minimum RGB-distance passing candidate along two quantized black/white blend paths. It keeps already-passing colors and returns `null` when that target cannot be reached with the background fixed. This is not a perceptual nearest-color guarantee and does not change the workbench UI.
