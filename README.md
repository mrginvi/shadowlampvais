# Free Shadow Lamp Studio

A browser-first React + TypeScript + Three.js shadow-lamp design workspace. Uploaded images are processed locally in the browser. No account, payment service, server-side image processing, or cloud upload is required.

## Run locally

```bash
npm install
npm run dev
```

## Build for deployment

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` folder to any static hosting provider (Netlify, Vercel, Cloudflare Pages, GitHub Pages with the appropriate base path, or ordinary static hosting). No environment variables are required.

## Current implementation

- Four preview workspaces: Shadow, 3D Lamp, On the Wall (Lit), What You Get.
- Local upload of PNG, JPG/JPEG, WEBP and SVG; drag/drop and clipboard paste.
- Image thresholding, transparent-pixel handling, invert and mirror controls.
- Adjustable lamp dimensions, wall thickness, minimum-detail target, LED height and projection distance.
- Four generated wall-panel meshes based on the image mask and inverse point-source projection sampling.
- Three.js orbit/zoom preview and LED on/off control.
- STL and OBJ panel exports, 3MF assembly package, ZIP package, SVG template and README.

## Engineering limitations to verify before production

This is a deployable engineering starter, not a certified print pipeline. The current raster-to-panel mesher uses discrete solid cells; it does not yet perform continuous contour tracing, polygon union/offset, true bridge generation for loose islands, or robust watertight Boolean construction. The current preview projection is a point-source approximation and the illuminated canvas is a visual target preview, not a calibrated ray-traced wall simulation. Cover/battery/charging/switch components are not yet fully parameterized as independent production parts. The exported 3MF is a valid multi-object model package, but should be inspected in Bambu Studio for scale, orientation, manifoldness and fit. Always run slicer validation and a physical test print before selling or using a lamp.

## Deployment

Build with Node 20+ and publish `dist/`. The Google Fonts import is optional; the app falls back to system fonts when offline.
