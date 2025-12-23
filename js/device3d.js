/**
 * EECH 3D Device Visualization
 * Three.js Interactive Thermoelectric Cube
 * PINUS 3.0 Competition - Zahy & Ilham
 * 
 * CORRECT PHYSICS LAYOUT (bottom to top):
 * 1. Hot Plate (buried in sand) - bottom
 * 2. TEG Module - above hot plate
 * 3. Heatsink (cold side) - exposed to air
 * 4. Battery Pack
 * 5. LED Array - top
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let deviceGroup, environmentGroup;
let ledLight, hotPlateMesh, ledMeshes = [], heatsinkMeshes = [];
let labelSprites = [];
let animationId;
let autoRotate = false; // Default OFF
let showLabels = false; // Default OFF
let showEnvironment = false; // Default OFF

// Materials
const materials = {};

/**
 * Initialize 3D visualization
 */
export function init3D() {
    const canvas = document.getElementById('canvas-3d');
    if (!canvas) return;

    const container = canvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight || 400;

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a365d);
    scene.fog = new THREE.Fog(0x1a365d, 10, 25);

    // Camera
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5, 4, 5);

    // Renderer
    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.5;

    // Create materials
    createMaterials();

    // Lighting
    setupLighting();

    // Create environment (ground, ocean, palm trees)
    createEnvironment();

    // Create device
    createDevice();

    // Create labels
    createLabels();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Start animation
    animate();
}

/**
 * Create materials with proper PBR settings
 */
function createMaterials() {
    materials.frame = new THREE.MeshStandardMaterial({
        color: 0x2d3748,
        metalness: 0.3,
        roughness: 0.7
    });

    materials.hotPlate = new THREE.MeshStandardMaterial({
        color: 0xff5722,
        metalness: 0.4,
        roughness: 0.5,
        emissive: 0xff5722,
        emissiveIntensity: 0.3
    });

    materials.coldPlate = new THREE.MeshStandardMaterial({
        color: 0x64b5f6,
        metalness: 0.5,
        roughness: 0.4
    });

    materials.teg = new THREE.MeshStandardMaterial({
        color: 0x1e3a5f,
        metalness: 0.6,
        roughness: 0.3
    });

    materials.battery = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.2,
        roughness: 0.8
    });

    materials.led = new THREE.MeshStandardMaterial({
        color: 0xffeb3b,
        emissive: 0xffc107,
        emissiveIntensity: 1,
        metalness: 0,
        roughness: 0.2
    });

    materials.heatsink = new THREE.MeshStandardMaterial({
        color: 0xb0bec5,
        metalness: 0.8,
        roughness: 0.2
    });

    materials.sand = new THREE.MeshStandardMaterial({
        color: 0xd4b896,
        metalness: 0,
        roughness: 1
    });

    materials.palm = new THREE.MeshStandardMaterial({
        color: 0x5d4037,
        metalness: 0,
        roughness: 0.9
    });

    materials.palmLeaf = new THREE.MeshStandardMaterial({
        color: 0x2e7d32,
        metalness: 0,
        roughness: 0.8,
        side: THREE.DoubleSide
    });

    materials.ocean = new THREE.MeshStandardMaterial({
        color: 0x00acc1,
        metalness: 0.3,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85
    });
}

/**
 * Setup scene lighting
 */
function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Main directional light (sun)
    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sunLight.position.set(5, 10, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 25;
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0x87ceeb, 0.4);
    fillLight.position.set(-3, 2, -3);
    scene.add(fillLight);

    // LED point light
    ledLight = new THREE.PointLight(0xffeb3b, 0.5, 4);
    ledLight.position.set(0, 1.5, 0);
    scene.add(ledLight);
}

/**
 * Create environment (ground, ocean, palm trees)
 */
function createEnvironment() {
    environmentGroup = new THREE.Group();

    // Ground plane (sand)
    const groundGeo = new THREE.PlaneGeometry(30, 30);
    const ground = new THREE.Mesh(groundGeo, materials.sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    environmentGroup.add(ground);

    // Ocean plane in distance
    const oceanGeo = new THREE.PlaneGeometry(40, 40);
    const ocean = new THREE.Mesh(oceanGeo, materials.ocean);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(0, -0.6, -12);
    environmentGroup.add(ocean);

    // Palm trees (only visible when environment is ON)
    createPalmTree(-4, -0.5, -3);
    createPalmTree(4.5, -0.5, -2);
    createPalmTree(-3, -0.5, 4);

    scene.add(environmentGroup);
    updateEnvironmentVisibility();
}

/**
 * Create a simple palm tree
 */
function createPalmTree(x, y, z) {
    const treeGroup = new THREE.Group();
    treeGroup.userData.isTree = true;

    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.15, 3, 8);
    const trunk = new THREE.Mesh(trunkGeo, materials.palm);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Leaves (simple cones)
    const leafCount = 6;
    for (let i = 0; i < leafCount; i++) {
        const leafGeo = new THREE.ConeGeometry(0.8, 1.5, 4);
        const leaf = new THREE.Mesh(leafGeo, materials.palmLeaf);
        leaf.position.y = 3;
        leaf.rotation.x = Math.PI * 0.25;
        leaf.rotation.y = (i / leafCount) * Math.PI * 2;
        leaf.position.x = Math.cos(leaf.rotation.y) * 0.3;
        leaf.position.z = Math.sin(leaf.rotation.y) * 0.3;
        treeGroup.add(leaf);
    }

    treeGroup.position.set(x, y, z);
    environmentGroup.add(treeGroup);
}

/**
 * Create the thermoelectric device with correct physics layout
 */
function createDevice() {
    deviceGroup = new THREE.Group();

    const cubeWidth = 1.8;
    const cubeDepth = 1.8;
    let y = 0;

    // === LAYER 1: HOT PLATE (Bottom - buried in sand) ===
    const hotPlateGeo = new THREE.BoxGeometry(cubeWidth, 0.3, cubeDepth);
    hotPlateMesh = new THREE.Mesh(hotPlateGeo, materials.hotPlate);
    hotPlateMesh.position.y = y;
    hotPlateMesh.castShadow = true;
    hotPlateMesh.receiveShadow = true;
    hotPlateMesh.userData.label = 'HOT PLATE';
    deviceGroup.add(hotPlateMesh);
    y += 0.3;

    // === LAYER 2: TEG MODULE ===
    const tegGeo = new THREE.BoxGeometry(cubeWidth * 0.9, 0.25, cubeDepth * 0.9);
    const tegMesh = new THREE.Mesh(tegGeo, materials.teg);
    tegMesh.position.y = y + 0.125;
    tegMesh.castShadow = true;
    tegMesh.userData.label = 'TEG MODULE';
    deviceGroup.add(tegMesh);

    // TEG P-N elements
    const pMaterial = new THREE.MeshStandardMaterial({ color: 0xef5350, metalness: 0.3, roughness: 0.5 });
    const nMaterial = new THREE.MeshStandardMaterial({ color: 0x42a5f5, metalness: 0.3, roughness: 0.5 });

    for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) {
            const pGeo = new THREE.BoxGeometry(0.06, 0.18, 0.06);
            const nGeo = new THREE.BoxGeometry(0.06, 0.18, 0.06);

            const pMesh = new THREE.Mesh(pGeo, pMaterial);
            pMesh.position.set(i * 0.16 - 0.04, y + 0.125, j * 0.16);
            deviceGroup.add(pMesh);

            const nMesh = new THREE.Mesh(nGeo, nMaterial);
            nMesh.position.set(i * 0.16 + 0.04, y + 0.125, j * 0.16);
            deviceGroup.add(nMesh);
        }
    }
    y += 0.25;

    // === LAYER 3: HEATSINK (Cold Side) ===
    const heatsinkBaseGeo = new THREE.BoxGeometry(cubeWidth, 0.15, cubeDepth);
    const heatsinkBaseMesh = new THREE.Mesh(heatsinkBaseGeo, materials.heatsink);
    heatsinkBaseMesh.position.y = y + 0.075;
    heatsinkBaseMesh.castShadow = true;
    heatsinkBaseMesh.userData.label = 'HEATSINK';
    deviceGroup.add(heatsinkBaseMesh);
    heatsinkMeshes.push(heatsinkBaseMesh);

    // Heatsink fins
    const finCount = 10;
    const finWidth = cubeWidth / finCount - 0.02;
    const finHeight = 0.5;

    for (let i = 0; i < finCount; i++) {
        const finGeo = new THREE.BoxGeometry(finWidth * 0.7, finHeight, cubeDepth * 0.9);
        const finMesh = new THREE.Mesh(finGeo, materials.heatsink);
        const xPos = -cubeWidth / 2 + finWidth / 2 + i * (cubeWidth / finCount) + 0.01;
        finMesh.position.set(xPos, y + 0.15 + finHeight / 2, 0);
        finMesh.castShadow = true;
        deviceGroup.add(finMesh);
        heatsinkMeshes.push(finMesh);
    }
    y += 0.15 + finHeight;

    // === LAYER 4: BATTERY PACK ===
    const batteryGeo = new THREE.BoxGeometry(cubeWidth * 0.85, 0.25, cubeDepth * 0.65);
    const batteryMesh = new THREE.Mesh(batteryGeo, materials.battery);
    batteryMesh.position.y = y + 0.125;
    batteryMesh.castShadow = true;
    batteryMesh.userData.label = 'BATTERY';
    deviceGroup.add(batteryMesh);

    // Battery cells
    const cellCount = 4;
    const cellMaterial = new THREE.MeshStandardMaterial({ color: 0x2d3748, metalness: 0.4, roughness: 0.6 });

    for (let i = 0; i < cellCount; i++) {
        const cellGeo = new THREE.BoxGeometry(0.25, 0.2, 0.4);
        const cellMesh = new THREE.Mesh(cellGeo, cellMaterial);
        cellMesh.position.set(-0.5 + i * 0.35, y + 0.125, 0);
        deviceGroup.add(cellMesh);
    }
    y += 0.25;

    // === LAYER 5: LED ARRAY (Top) ===
    const ledBaseGeo = new THREE.BoxGeometry(cubeWidth, 0.15, cubeDepth);
    const ledBaseMesh = new THREE.Mesh(ledBaseGeo, materials.frame);
    ledBaseMesh.position.y = y + 0.075;
    ledBaseMesh.castShadow = true;
    ledBaseMesh.userData.label = 'LED ARRAY';
    deviceGroup.add(ledBaseMesh);

    // LED bulbs
    const ledCount = 5;
    const ledSpacing = cubeWidth / (ledCount + 1);

    for (let i = 0; i < ledCount; i++) {
        const ledGeo = new THREE.SphereGeometry(0.1, 16, 16);
        const ledMesh = new THREE.Mesh(ledGeo, materials.led.clone());
        ledMesh.position.set(-cubeWidth / 2 + ledSpacing * (i + 1), y + 0.2, 0);
        deviceGroup.add(ledMesh);
        ledMeshes.push(ledMesh);
    }

    // LED dome cover
    const domeGeo = new THREE.CylinderGeometry(cubeWidth * 0.35, cubeWidth * 0.4, 0.2, 32);
    const domeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.25,
        metalness: 0,
        roughness: 0.1
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMaterial);
    domeMesh.position.y = y + 0.25;
    deviceGroup.add(domeMesh);

    // Position device - partially buried in sand
    deviceGroup.position.y = -0.15; // Hot plate is below ground level
    scene.add(deviceGroup);
}

/**
 * Create text labels for components
 */
function createLabels() {
    const labelData = [
        { text: 'LED Array', y: 1.4, color: 0xffeb3b },
        { text: 'Battery (3.7V)', y: 1.0, color: 0x666666 },
        { text: 'Heatsink (Cold)', y: 0.6, color: 0x64b5f6 },
        { text: 'TEG Module', y: 0.15, color: 0x00bcd4 },
        { text: 'Hot Plate', y: -0.15, color: 0xff5722 }
    ];

    labelData.forEach(data => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;

        context.fillStyle = 'rgba(0,0,0,0.7)';
        context.fillRect(0, 0, 256, 64);

        context.font = 'bold 24px Inter, sans-serif';
        context.fillStyle = '#ffffff';
        context.textAlign = 'center';
        context.fillText(data.text, 128, 42);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.set(1.5, data.y, 0);
        sprite.scale.set(1.5, 0.4, 1);
        sprite.visible = showLabels;

        labelSprites.push(sprite);
        scene.add(sprite);
    });
}

/**
 * Update labels visibility
 */
function updateLabelsVisibility() {
    labelSprites.forEach(sprite => {
        sprite.visible = showLabels;
    });
}

/**
 * Update environment visibility
 */
function updateEnvironmentVisibility() {
    if (environmentGroup) {
        environmentGroup.traverse(child => {
            if (child.userData && child.userData.isTree) {
                child.visible = showEnvironment;
            }
        });
    }
}

/**
 * Update 3D visualization with physics results
 */
export function update3D(results) {
    if (!deviceGroup) return;

    const { deltaT, ledIntensity, charging } = results;

    // Update hot plate color based on temperature
    const heatIntensity = Math.min(1, Math.max(0, deltaT / 50));
    const hue = 0.05 - heatIntensity * 0.03;
    const hotColor = new THREE.Color().setHSL(hue, 0.9, 0.5 + heatIntensity * 0.15);

    if (hotPlateMesh) {
        materials.hotPlate.color = hotColor;
        materials.hotPlate.emissive = hotColor;
        materials.hotPlate.emissiveIntensity = heatIntensity * 0.5;
    }

    // Update LED brightness - more dramatic difference
    const ledBrightness = charging ? Math.max(0.2, ledIntensity) : 0.05;

    ledMeshes.forEach(led => {
        if (led.material) {
            led.material.emissiveIntensity = ledBrightness * 3;
            led.material.color.setHSL(0.13, 1, 0.5 + ledBrightness * 0.4);
        }
    });

    if (ledLight) {
        ledLight.intensity = charging ? ledBrightness * 3 : 0.05;
        ledLight.color.setHSL(0.12, 1, 0.6);
    }

    // Update heatsink color (cooler when more heat flow)
    const coolColor = new THREE.Color().setHSL(0.55, 0.5 + heatIntensity * 0.3, 0.7);
    heatsinkMeshes.forEach(mesh => {
        mesh.material.color = coolColor;
    });
}

/**
 * Toggle auto-rotate
 */
export function setAutoRotate(enabled) {
    autoRotate = enabled;
    if (controls) {
        controls.autoRotate = enabled;
    }
}

/**
 * Get auto-rotate state
 */
export function getAutoRotate() {
    return autoRotate;
}

/**
 * Toggle labels visibility
 */
export function setLabelsVisible(visible) {
    showLabels = visible;
    updateLabelsVisibility();
}

/**
 * Get labels visibility state
 */
export function getLabelsVisible() {
    return showLabels;
}

/**
 * Toggle environment visibility (palm trees etc)
 */
export function setEnvironmentVisible(visible) {
    showEnvironment = visible;
    updateEnvironmentVisibility();
}

/**
 * Get environment visibility state
 */
export function getEnvironmentVisible() {
    return showEnvironment;
}

/**
 * Reset camera to default position
 */
export function resetCamera() {
    if (camera && controls) {
        camera.position.set(5, 4, 5);
        controls.reset();
    }
}

/**
 * Handle window resize
 */
function onWindowResize() {
    const canvas = document.getElementById('canvas-3d');
    if (!canvas || !camera || !renderer) return;

    const container = canvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight || 400;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

/**
 * Animation loop
 */
function animate() {
    animationId = requestAnimationFrame(animate);

    if (controls) {
        controls.update();
    }

    // Subtle device floating animation
    if (deviceGroup) {
        deviceGroup.position.y = -0.15 + Math.sin(Date.now() * 0.001) * 0.015;
    }

    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

/**
 * Cleanup 3D resources
 */
export function cleanup3D() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    window.removeEventListener('resize', onWindowResize);

    if (renderer) {
        renderer.dispose();
    }

    scene?.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
            if (Array.isArray(object.material)) {
                object.material.forEach(m => m.dispose());
            } else {
                object.material.dispose();
            }
        }
    });
}
