"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function Helmet({ progress }: { progress: RefObject<number> }) {
  const { scene, animations } = useGLTF("/models/AeroWave.glb");
  const model = useMemo(() => scene.clone(true), [scene]);
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model]);
  const action = useRef<THREE.AnimationAction | null>(null);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);
  const cameraDirection = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const clip = THREE.AnimationClip.findByName(animations, "Explode");
    if (!clip) throw new Error("AeroWave: Explode clip not found");
    const a = mixer.clipAction(clip);
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    a.play();
    a.paused = true; // sample an exact time; do not advance on wall-clock time
    action.current = a;
    return () => {
      action.current = null;
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    };
  }, [animations, mixer, model]);

  useFrame(() => {
    const a = action.current;
    if (!a) return;
    const s = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
    // Hero hold; explode; hold the exploded view; close again.
    const p = s < 0.13 ? 0 : s < 0.66 ? (s - 0.13) / 0.53
      : s < 0.82 ? 1 : 1 - (s - 0.82) / 0.18;
    a.time = THREE.MathUtils.clamp(p, 0, 1) * a.getClip().duration;
    mixer.update(0);
    // Pull the camera back as the assembly length grows. glTF is Y-up,
    // +Z points towards the visor and -Z towards the rear.
    const eased = p*p*(3-2*p);
    const aspect = size.width / Math.max(1, size.height);
    const yaw = 0.77 + 0.42*eased + 0.10*Math.sin(2*Math.PI*s);
    const distance = THREE.MathUtils.lerp(
      Math.max(0.57, 0.59/aspect),
      Math.max(1.28, 2.52/aspect),
      eased
    );
    cameraTarget.set(0, 0.023*eased, 0.008 - 0.19*eased);
    cameraDirection.set(Math.sin(yaw), 0.07 + 0.26*eased, Math.cos(yaw)).normalize();
    camera.position.copy(cameraTarget).addScaledVector(cameraDirection, distance);
    camera.lookAt(cameraTarget);
  });

  return <primitive object={model} />;
}
useGLTF.preload("/models/AeroWave.glb");

export default function AeroWaveScroll() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (!section.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.current = 0;
      return;
    }
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => { progress.current = self.progress; },
    });
    progress.current = trigger.progress;
    return () => { trigger.kill(); };
  }, []);

  return (
    <section ref={section} style={{ height: "450vh", background: "#171719" }}>
      <style>{`
        .aw-sticky { position: sticky; top: 0; height: 100vh; }
        @media (prefers-reduced-motion: reduce) {
          section:has(> .aw-sticky) { height: 100vh !important; }
        }
      `}</style>
      <div className="aw-sticky" aria-label="AeroWave concept helmet exploded view">
        <Canvas dpr={[1, 1.75]} camera={{ fov: 39, near: 0.01, far: 20 }}>
          <color attach="background" args={["#171719"]} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[2, 3, 4]} intensity={2.2} color="#e1edff" />
          <directionalLight position={[-3, 2, -2]} intensity={1.6} color="#dde1ed" />
          <directionalLight position={[0, -1, 2]} intensity={0.45} color="#fff4ea" />
          <Environment resolution={256} frames={1}>
            <Lightformer intensity={3.4} position={[0,4,0]} scale={[6,3,1]} rotation-x={Math.PI/2} />
            <Lightformer intensity={2.6} position={[0,1,4]} scale={[1,4,1]} rotation-y={Math.PI} />
            <Lightformer intensity={2.2} position={[-4,0,0]} scale={[2,5,1]} rotation-y={Math.PI/2} />
            <Lightformer intensity={4} position={[0,1,-4]} scale={[5,1,1]} />
          </Environment>
          <Suspense fallback={null}><Helmet progress={progress} /></Suspense>
        </Canvas>
      </div>
    </section>
  );
}
