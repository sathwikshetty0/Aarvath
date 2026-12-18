# CAMX / Dual camera concept 01

Open CAMX-Viewer.html in Chrome or Edge. Everything runs locally. Drag to orbit, use the wheel or pinch to zoom and drag the slider to separate the components. The Studio, Exploded, Lens and Back controls reset the camera angle.

## Files

- CAMX.glb is the website asset. The main enclosure spans approximately 110 mm. The scene uses metres with +Y up and +Z facing the viewer. Preserve the CAMX parent scale. Geometry, materials and two animation clips are embedded. No codecs, external textures or network requests are necessary.
- CAMX.blend is the editable Blender 4.3 source. Frames 1, 61 and 121 show the assembled, exploded and reassembled device. Keep the supplied GLB for the website. The source uses a studio floor, lights and camera excluded from the GLB.
- The PNG renders are 2048 × 1152. Use Studio as a poster during loading and Exploded for a reduced-motion alternative.
- CAMX-scroll.js provides the camera move, disassembly and lens transition. viewer.js is the unbundled source for the offline viewer, using Three.js 0.187.0. The viewer includes the Three.js licence.

## Antigravity integration prompt

Use the supplied CAMX.glb directly for the first five stages of the CAMX homepage. Preserve its original named nodes, materials and scale. Import CAMX-scroll.js into a client component. Load the GLB once with GLTFLoader and call setupCamx(gltf) once after loading. Add gltf.scene to the scene. Use a perspective camera with a 27 degree vertical field of view, near plane 0.0002 and far plane 6. Set aspect from the canvas and update the projection matrix after every resize.

Light the model with a dark studio environment and white rectangular softbox reflections. Reference viewer.js for exact setup. Use ACES filmic tone mapping and sRGB output. Use a transparent WebGL canvas over #080808. Fade in light and canvas opacity during the first tenth of the scroll. Bind normalised GSAP ScrollTrigger progress to rig.scroll(progress, camera), where rig is the return value of setupCamx. Use its numeric return value for opacity of a separate muted, playsInline road video over the canvas. Preload the first frame before starting the crossfade. Reverse everything on upward scrolling. Add the detection and mobile UI sequences only after the road clip fills the viewport. Road footage and software screens are separate website assets.

For alternate choreography use rig.separate(t) with t between 0 and 1 instead of rig.scroll. It returns the world-space position of LensTarget. Use only one animation controller at a time. Call rig.dispose() on unmount. Dispose owned geometry and materials separately. Respect reduced-motion preferences and fall back to the stills if WebGL is unavailable.

## Animation map

Explode runs 0–2 seconds. Scrub in reverse for reassembly. Showcase runs 0–4 seconds and returns to the start. Both clips animate 18 named groups. LensTarget and BodyOrigin are intentionally empty reference points.

- OpticalGlass, FocusRing, LensBarrel, ImageSensor
- Faceplate, PerimeterSeal, Chassis, BackShell, Fasteners
- ComputeBoard, GNSS_M9N, Cellular, AIAccelerator, PowerBoard
- ThermalSpreader, HeatSink, WindshieldMount, RearCamera

Optical elements use reflective layered surfaces for realtime rendering. Internal electronics, mounting details and clearances are illustrative. This is a visual design for product storytelling. Engineering validation, manufacturing and fit checks are outside this model.
