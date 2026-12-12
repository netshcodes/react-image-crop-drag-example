# react-image-crop-drag demo

A one-page example of [react-image-crop-drag](https://www.npmjs.com/package/react-image-crop-drag), installed from npm the way any consumer installs it. Set every prop from the panel, drag the frame, then copy the JSX for the state you ended up with.

## Run it

```bash
npm install
npm run dev
```

Vite serves the page at http://localhost:5173/react-image-crop-drag-example/.

## Deploy it

Pushing to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. Enable that once in Settings, Pages, by setting Source to GitHub Actions.

`vite.config.ts` sets [`base`](https://vite.dev/config/shared-options.html#base) to `/react-image-crop-drag-example/`, the path Pages serves this repo from. The dev server, `npm run preview`, and the deployed site all read that one value, so a path that works locally works on Pages. Change it if you rename the repo or move to a host that serves from a domain root.

`npm run build` writes the same static site to `dist/` if you would rather host it yourself.

## What the page does

| Control | Prop it sets | What it shows |
| --- | --- | --- |
| The image row | `src`, `alt` | Three samples with different aspect ratios, plus any image you load from your own disk. |
| Panorama, Square, Portrait | `containerWidth`, `containerHeight` | The frame is fixed in pixels and the image is scaled to cover it. |
| Draggable | `isEditing` | Switched off, the frame keeps its crop, leaves the tab order, and ignores pointer and key input. |
| zoom | `zoom` | Below the fit the image stops covering the frame, so it centres and stops moving. |

Click the install command in the header to copy it. The chips next to it open the package on npmjs and the demo source on GitHub.

The readout under the frame reports the source size, the size the component scaled it to, which axes you can still drag, and the live image offset reported by `onOffsetChange`. You can drag an axis only while the scaled image is larger than the frame on that axis, which is why a tall source drags vertically but not horizontally.

Images you upload stay in the browser. The page reads them through `URL.createObjectURL` and never sends the file anywhere.

The three samples are SVGs with a percent ruler and a focal point marker, so you can tell which part of the source the frame sits on while you drag.

## Props

`ImageCropView` takes the props below. The panel exposes the ones marked with a control. The page sets or listens to the rest.

| Prop | Type | Default | Here | What it does |
| --- | --- | --- | --- | --- |
| `src` | `string` | required | image row | Image URL. Anything an `img` accepts, including the blob URL the upload creates. |
| `alt` | `string` | `"Croppable image"` | from the image label | Alt text for the image. |
| `containerWidth` | `number` | `800` | frame row | Frame width in pixels. |
| `containerHeight` | `number` | `400` | frame row | Frame height in pixels. |
| `isEditing` | `boolean` | `false` | Draggable switch | While true, the frame takes pointer and keyboard input. While false, it keeps the current position and ignores both. |
| `zoom` | `number` | `1` | zoom slider | Multiplies both dimensions after the cover scale. |
| `onOffsetChange` | `(offset: { x: number; y: number }) => void` | none | offset readout | Called with the clamped image offset after every move, zoom, resize, or load, including the initial centred position. |
| `onLoad` | `(size: { width: number; height: number }) => void` | none | not used | Called with the natural size of the image once it decodes. |
| `onError` | `(error: unknown) => void` | none | not used | Called when the image fails to load. Without it, the error and `src` are logged to the console. |

The component takes no `className`, `style`, `id`, or event props, and it forwards no extra props to the DOM. Wrap it to place it in a layout.

## How the crop behaves

- The image is scaled to cover the frame first, then `zoom` multiplies both dimensions. Aspect ratio is preserved.
- You can drag an axis only while the image overflows it. An axis that fits stays centred.
- Changing `zoom`, `containerWidth`, or `containerHeight` keeps the position. Changing `src` loads the new image and centres it.
- A drag follows the pointer. An arrow key moves the image 20px and eases over 100ms.

This demo also imports `coverSize` from the package. It is the same geometry the component enforces, so the readout under the frame cannot disagree with it. `clampOffset` and `centerOffset` are exported too, along with the `ImageCropViewProps`, `Offset`, and `Size` types.

## How it is put together

- `src/catalog.ts` holds the sample images, the frame sizes, and `fit`, which reuses the component's exported `coverSize` for the readout.
- `src/App.tsx` holds the selected image, the uploaded image, the frame, `isEditing`, and `zoom`. The code block is derived from that state, so it cannot disagree with the frame above it.
- `src/index.css` holds the design tokens and the layout. Colours are semantic tokens with light and dark values, so the page follows the system colour scheme.
- `public/samples/` holds the three SVG samples.
