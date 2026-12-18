import * as THREE from 'three'

// Pass a fresh GLTFLoader result once. Use in a client-side render loop.
export function setupCamx(gltf) {
  const root = gltf.scene
  const clip = THREE.AnimationClip.findByName(gltf.animations, 'Explode')
  const mixer = new THREE.AnimationMixer(root)
  const action = mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  const lens = root.getObjectByName('LensTarget')
  const clamp = x => Math.max(0, Math.min(1, x))
  const ease = x => x * x * (3 - 2 * x)
  const v = (x,y,z) => new THREE.Vector3(x,y,z)
  const center = new THREE.Vector3(), pos = new THREE.Vector3(), target = new THREE.Vector3()
  function separate(progress) {
    action.paused = false
    mixer.setTime(clip.duration * clamp(progress))
    root.updateMatrixWorld(true)
    lens.getWorldPosition(target)
    return target
  }
  // Camera and scene must be unparented or under identity transforms.
  // Returns the opacity to apply to the road video on top of the canvas.
  function scroll(progress, camera) {
    const p = clamp(progress)
    const stage = (a,b) => ease(clamp((p-a)/(b-a)))
    const open = stage(.21,.46) - stage(.53,.75)
    const zoom = stage(.75,1)
    const fit = Math.max(.92,1.16/camera.aspect)
    root.rotation.y = -.52*(1-stage(0,.22)) - .4*stage(.1,.27)*(1-stage(.52,.74))
    separate(open)
    center.set(.012,.004,0).lerp(v(0,.003,.01),open).lerp(target,zoom)
    pos.set(.12,.082,.35).lerp(v(.36,.214,.575),open).multiplyScalar(fit)
    pos.lerp(v(0,0,.003),zoom)
    camera.position.copy(center).add(pos)
    camera.lookAt(center)
    return stage(.921,.996)
  }
  function dispose() { mixer.stopAllAction(); mixer.uncacheRoot(root) }
  return {separate, scroll, dispose, lens}
}
