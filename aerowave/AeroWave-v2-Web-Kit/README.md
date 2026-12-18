# AeroWave v2 · Aarvath Mobhitech
This kit replaces the original concept helmet with a sculpted shell, a curved single-skin visor, low-profile microphone grilles, fitted tail cover, side inlays and a revised chin and crown intake.

## Quick swap
Copy public/models/AeroWave.glb into your project's public/models folder and replace the previous asset. The old group names and Explode clip are preserved. Refresh the page with the browser cache disabled if you still see the previous helmet. The standalone versioned download is the same binary and can be renamed to AeroWave.glb.

## Optional React integration
The included components/AeroWaveScroll.tsx example is for React projects using Three.js, React Three Fiber, Drei and GSAP. Install versions compatible with your project's React version. Render the component on a client-side page and make sure no ancestor has a scrolling overflow that disrupts sticky positioning. The example includes product lighting, a scroll-controlled camera, a hold and reverse, and a reduced-motion setting. Check the browser on your target phones. The example hasn't been run inside your project.

The studio PNG shows two angles of the same asset, with the rear view reduced in scale. The GLB contains one helmet and no lighting, background or scene camera. For comparable highlights on the shield and satin panels, use a studio environment with large rectangular light sources. Avoid a single bright front light. Use the studio PNG as a poster or static fallback.

## For Codex
Load /models/AeroWave.glb with GLTFLoader. Use the Explode clip and the existing named groups. Start assembled, rotate from a three-quarter view towards the side while pulling the camera back, pause with the exploded parts visible, then reverse the clip for reassembly. For direct control, use a paused, playing AnimationAction and sample action.time from normalised scroll progress times clip.duration. Call mixer.update(0) after setting time. Never layer a second translation animation on these same groups. Use a parent object for whole-helmet motion. Add a static fallback if WebGL is unavailable. Verify responsive framing at 0%, 50% and 100% of the clip.

## Model contract
glTF 2.0, self-contained, Y up, visor facing +Z. The single Explode clip lasts about 4.03 seconds. The 15 groups under AeroWave retain their original names. Local position metadata uses glTF coordinates. The root has non-uniform scale, so use each group's world position for UI anchors. Some large groups share the origin. Use the appropriate mesh bounding box for accurate callouts.

- Helmet_Shell, Visor, EPS_Liner, Comfort_Padding
- Microphone_Front, Microphone_Rear, Microphone_Left, Microphone_Right
- Haptic_Front, Haptic_Rear, Haptic_Left, Haptic_Right
- Edge_AI_PCB, Battery, Electronics_Housing

## Source and validation
Open source/AeroWave.blend in Blender 4.3 or newer. The source scene includes studio lights and a floor. Select the AeroWave hierarchy for a model-only export. The Blender timeline spans frames 1–121 at 30 fps. The supplied GLB combines the group actions into one clip. The source generator is included for editable parameters. Run it in a blank Blender background session in a separate work directory using blender -b --python generate.py. It clears the active scene. Set the environment variable SAVE=1 to save the Blender file as well. If the original system font is unavailable, generated text will use Blender's fallback.

The GLB was re-imported and rendered in Blender. Mesh indices, finite positions, animation times and endpoints were checked. This is a visual concept, with illustrative clearances, electronics and layer thicknesses. It has no structural or safety validation.
