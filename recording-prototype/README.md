# Clarity EHR recording prototype

A local, click-through version of the anonymized Clarity EHR chart from Figma, made for recording the
model exploration and bucket clips in the clinical documentation case study.

This folder lives on its own branch and is not meant to be merged into the live site.

## Open it

Double-click `index.html`. It runs straight from the folder in Chrome or Safari, with no install and no server.
The chart is drawn at Figma's frame size (2186 × 1288) and scales to fit the window, so every recording has the same 16:10-ish framing.
Make the browser full screen (or use a window around 1600 × 940) before recording.

## Scenes

| Key | Scene | What to do |
| --- | --- | --- |
| 1 | Model A: sticky note | Drag the Pulmonary Function Testing card onto the purple **Note** button in the nav. The chart scrims and the note drawer slides out with the result added to the HPI. Clicking the button alone also opens it; click the scrim or press Esc to close. |
| 2 | Model B: action panel | Needs attention, Messages and Notes float in the right panel. Click the Notes module to expand it over the panel while the chart stays put. Once it's open you can drag the PFT card into the note. |
| 3 | Bucket | Drag the summary header (the whole page), the PFT card, the vitals section or the Intake Assessment item into the Clinical Note module. Click the mic to dictate a thought, click it again to stop, then hit **Generate**. |
| 4 | Evolution | Press P. The three floating modules collapse into the components team's tabbed action panel, with tabs in the bottom right. |

## Controls

- **H** hides or shows the control bar (hide it before you record)
- **P** plays the current scene on its own with a smooth on-screen cursor, so takes are repeatable
- **R** resets the scene
- **S** slows autoplay down by about 1.6×
- **1–4** switch scenes

URL options: `index.html?scene=bucket&clean=1&autoplay=1` opens a scene with the bar hidden and starts autoplay.

## Notes

- Layout, colors, type sizes and copy come from the Figma file. Fonts are Inter and Plus Jakarta Sans, bundled in `assets/fonts`. Icons are Lucide, inlined in `icons.js`.
- The Messages module and its two messages are placeholders; Figma has no Messages card.
- The "Recent results" card with the PFT FEV1 result was added to the chart summary so there is something to drag.
