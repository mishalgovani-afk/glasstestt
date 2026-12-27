// placeholder
export default { id: 's03-air', dur: 24, grade: 'ad', enter: 'flash', assets: [], build(ctx) { const { THREE } = ctx; const scene = new THREE.Scene(); scene.background = new THREE.Color('#402060'); return { scene, camera: new THREE.PerspectiveCamera(40, 1, 0.05, 400), update() {} }; } };
