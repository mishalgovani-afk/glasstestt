// placeholder
export default { id: 's05-boardroom', dur: 28, grade: 'boardroom', enter: 'melt', assets: ['set-boardroom', 'char-gorge'], build(ctx) { const { THREE } = ctx; const scene = new THREE.Scene(); scene.background = new THREE.Color('#402060'); return { scene, camera: new THREE.PerspectiveCamera(40, 1, 0.05, 400), update() {} }; } };
