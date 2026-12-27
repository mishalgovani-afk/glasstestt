// placeholder
export default { id: 's02-city', dur: 22, grade: 'city', enter: 'cut', assets: [], build(ctx) { const { THREE } = ctx; const scene = new THREE.Scene(); scene.background = new THREE.Color('#402060'); return { scene, camera: new THREE.PerspectiveCamera(40, 1, 0.05, 400), update() {} }; } };
