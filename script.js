import * as THREE from 'three';

// ============================================================
// 1. 天体数据
// ============================================================
const BODIES = {
    sun: {
        name: '太阳', radius: 4.2, color: 0xffaa33, distance: 0, speed: 0,
        info: { '类型': 'G型主序星', '直径': '约 139.2 万公里', '表面温度': '约 5,500°C', '质量占比': '太阳系 99.86%', '年龄': '约 46 亿年' }
    },
    mercury: {
        name: '水星', radius: 0.7, color: 0x9e9e9e, distance: 7, speed: 0.04,
        info: { '类型': '类地行星', '直径': '4,879 公里', '公转周期': '88 地球日', '自转周期': '58.6 地球日', '表面温度': '-173°C 至 427°C' }
    },
    venus: {
        name: '金星', radius: 1.0, color: 0xe8b46a, distance: 10, speed: 0.025,
        info: { '类型': '类地行星', '直径': '12,104 公里', '公转周期': '225 地球日', '自转周期': '243 地球日（逆向）', '表面温度': '约 465°C' }
    },
    earth: {
        name: '地球', radius: 1.12, color: 0x3a7bd5, distance: 13.5, speed: 0.018,
        info: { '类型': '类地行星', '直径': '12,742 公里', '公转周期': '365.25 天', '自转周期': '23 小时 56 分', '卫星': '1 颗（月球）' }
    },
    mars: {
        name: '火星', radius: 0.82, color: 0xc1440e, distance: 17, speed: 0.014,
        info: { '类型': '类地行星', '直径': '6,779 公里', '公转周期': '687 地球日', '自转周期': '24 小时 37 分', '卫星': '2 颗' }
    },
    jupiter: {
        name: '木星', radius: 2.8, color: 0xc9a87c, distance: 24, speed: 0.008,
        info: { '类型': '气态巨行星', '直径': '139,820 公里', '公转周期': '11.86 地球年', '自转周期': '9 小时 56 分', '卫星': '95 颗以上' }
    },
    saturn: {
        name: '土星', radius: 2.35, color: 0xe0c080, distance: 31, speed: 0.006,
        info: { '类型': '气态巨行星', '直径': '116,460 公里', '公转周期': '29.46 地球年', '自转周期': '10 小时 42 分', '光环': '冰粒与岩石构成' }
    },
    uranus: {
        name: '天王星', radius: 1.55, color: 0x7ec8e3, distance: 37, speed: 0.004,
        info: { '类型': '冰巨星', '直径': '50,724 公里', '公转周期': '84 地球年', '自转周期': '17 小时 14 分（侧躺）', '卫星': '28 颗' }
    },
    neptune: {
        name: '海王星', radius: 1.5, color: 0x3b5ba5, distance: 43, speed: 0.003,
        info: { '类型': '冰巨星', '直径': '49,244 公里', '公转周期': '164.8 地球年', '自转周期': '16 小时 6 分', '卫星': '16 颗' }
    }
};

// ============================================================
// 2. Three.js 场景（无 OrbitControls，完全手控）
// ============================================================
const container = document.getElementById('canvas-container');
const loadingEl = document.getElementById('loading');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x08101b);

// 正交相机提供固定俯视的2D上帝视角，不再支持绕日旋转与俯仰。
const viewHeight = 100;
const camera = new THREE.OrthographicCamera(
    -viewHeight * window.innerWidth / window.innerHeight / 2,
    viewHeight * window.innerWidth / window.innerHeight / 2,
    viewHeight / 2,
    -viewHeight / 2,
    0.1,
    2000
);
camera.up.set(0, 0, -1);
camera.position.set(0, 100, 0);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// 相机注视目标（固定太阳位置）
const cameraTarget = new THREE.Vector3(0, 0, 0);

function updateOrthographicZoom() {
    const aspect = window.innerWidth / window.innerHeight;
    const height = viewHeight / zoomFactor;
    camera.left = -height * aspect / 2;
    camera.right = height * aspect / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.position.set(cameraTarget.x, 100, cameraTarget.z);
    camera.lookAt(cameraTarget);
    camera.updateProjectionMatrix();
}

// ============================================================
// 3. 光照 + 星空
// ============================================================
scene.add(new THREE.AmbientLight(0x6685ad, 1.55));
const sunLight = new THREE.PointLight(0xffe0ad, 3.8, 0, 0);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);
const fillLight = new THREE.DirectionalLight(0x668cff, 0.55);
fillLight.position.set(-20, 30, 20);
scene.add(fillLight);

function createStars() {
    const count = 4000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
        const r = 200 + Math.random() * 600;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i] = r * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.58, transparent: true, opacity: 0.82, sizeAttenuation: true })));
}
createStars();

// ============================================================
// 4. 创建天体
// ============================================================
const planets = [];
const clickableMeshes = [];

function createSurfaceTexture(key) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    const image = context.createImageData(canvas.width, canvas.height);
    const pixels = image.data;
    const hash = (x, y, seed) => {
        const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
        return value - Math.floor(value);
    };
    const noise = (x, y, seed) => {
        const x0 = Math.floor(x), y0 = Math.floor(y);
        const fx = x - x0, fy = y - y0;
        const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        const top = THREE.MathUtils.lerp(hash(x0, y0, seed), hash(x0 + 1, y0, seed), sx);
        const bottom = THREE.MathUtils.lerp(hash(x0, y0 + 1, seed), hash(x0 + 1, y0 + 1, seed), sx);
        return THREE.MathUtils.lerp(top, bottom, sy);
    };
    const palettes = {
        sun: [[190, 48, 7], [255, 195, 55]],
        mercury: [[58, 55, 51], [184, 164, 137]],
        venus: [[133, 66, 20], [255, 220, 143]],
        earth: [[8, 39, 91], [43, 125, 83]],
        mars: [[91, 38, 23], [229, 117, 65]],
        jupiter: [[111, 58, 37], [235, 197, 149]],
        saturn: [[132, 103, 58], [246, 224, 169]],
        uranus: [[24, 105, 127], [153, 232, 236]],
        neptune: [[20, 43, 112], [87, 157, 238]]
    };
    const [dark, light] = palettes[key];

    for (let y = 0; y < canvas.height; y++) {
        const latitude = y / canvas.height;
        for (let x = 0; x < canvas.width; x++) {
            const u = x / canvas.width;
            const broad = noise(u * 7, latitude * 5, key.length);
            const detail = noise(u * 31, latitude * 17, key.length + 4);
            const fine = noise(u * 96, latitude * 48, key.length + 9);
            const band = Math.sin(latitude * (key === 'jupiter' ? 100 : 62) + broad * 3.4);
            let amount = 0.28 + broad * 0.5 + detail * 0.18;
            let red, green, blue;

            if (key === 'earth') {
                const continent = broad * 0.72 + detail * 0.28 > 0.54;
                const polar = Math.abs(latitude - 0.5) > 0.455;
                const ocean = [8, 39, 91];
                const land = polar ? [204, 218, 210] : [44 + detail * 46, 99 + broad * 58, 55 + detail * 24];
                [red, green, blue] = continent ? land : ocean.map((value, index) => value + detail * [7, 17, 26][index]);
                if (fine > 0.79 && !polar) [red, green, blue] = [207, 220, 224];
            } else if (['jupiter', 'saturn', 'venus', 'uranus', 'neptune'].includes(key)) {
                amount = 0.48 + band * 0.19 + broad * 0.25 + (fine - 0.5) * 0.12;
                if (key === 'venus') amount = 0.42 + Math.sin(latitude * 34 + broad * 5) * 0.14 + detail * 0.35;
                if (key === 'uranus' || key === 'neptune') amount = 0.5 + band * 0.1 + broad * 0.28;
                [red, green, blue] = dark.map((value, index) => value + (light[index] - value) * amount);
            } else {
                [red, green, blue] = dark.map((value, index) => value + (light[index] - value) * amount);
            }

            const pixel = (y * canvas.width + x) * 4;
            pixels[pixel] = red;
            pixels[pixel + 1] = green;
            pixels[pixel + 2] = blue;
            pixels[pixel + 3] = 255;
        }
    }
    context.putImageData(image, 0, 0);

    if (key === 'mercury' || key === 'mars') {
        for (let i = 0; i < 36; i++) {
            const x = hash(i, 2, key.length) * canvas.width;
            const y = 18 + hash(i, 7, key.length) * (canvas.height - 36);
            const radius = 2 + hash(i, 13, key.length) * (key === 'mercury' ? 13 : 7);
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.fillStyle = 'rgba(24, 20, 18, 0.2)';
            context.fill();
            context.beginPath();
            context.arc(x - radius * 0.15, y - radius * 0.18, radius * 0.72, 0, Math.PI * 2);
            context.strokeStyle = 'rgba(245, 220, 190, 0.22)';
            context.lineWidth = Math.max(1, radius * 0.12);
            context.stroke();
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
}

function createSun() {
    const d = BODIES.sun;
    const texture = createSurfaceTexture('sun');
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(d.radius, 48, 48),
        new THREE.MeshStandardMaterial({
            map: texture,
            emissive: 0xffffff,
            emissiveMap: texture,
            emissiveIntensity: 0.45,
            roughness: 0.4
        })
    );
    mesh.userData = { bodyKey: 'sun', ...d };
    scene.add(mesh);
    clickableMeshes.push(mesh);

    const glow = new THREE.Mesh(
        new THREE.SphereGeometry(d.radius * 1.25, 32, 32),
        new THREE.MeshBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.12 })
    );
    scene.add(glow);
}

function createPlanet(key) {
    const d = BODIES[key];
    if (key === 'sun') { createSun(); return; }

    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(d.radius, 32, 32),
        new THREE.MeshStandardMaterial({ map: createSurfaceTexture(key), roughness: 0.82, metalness: 0.02 })
    );
    mesh.userData = { bodyKey: key, ...d };

    const angle = Math.random() * Math.PI * 2;
    mesh.position.x = Math.cos(angle) * d.distance;
    mesh.position.z = Math.sin(angle) * d.distance;
    scene.add(mesh);
    clickableMeshes.push(mesh);

    if (key === 'saturn') {
        const rings = new THREE.Mesh(
            new THREE.RingGeometry(d.radius * 1.45, d.radius * 2.55, 96),
            new THREE.MeshStandardMaterial({
                color: 0xd7c394,
                roughness: 0.95,
                metalness: 0.02,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.78
            })
        );
        rings.rotation.x = -Math.PI / 2;
        rings.rotation.z = 0.12;
        mesh.add(rings);
    }

    // 轨道线
    const pts = [];
    for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * d.distance, 0, Math.sin(a) * d.distance));
    }
    scene.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x335588, transparent: true, opacity: 0.3 })
    ));

    planets.push({ mesh, data: d, angle });
}

Object.keys(BODIES).forEach(createPlanet);

// ============================================================
// 5. 手控状态
// ============================================================
const videoEl = document.getElementById('input-video');
const overlayCanvas = document.getElementById('overlay-canvas');
const overlayCtx = overlayCanvas.getContext('2d');

let zoomFactor = 1.0;
const ZOOM_MIN = 0.35, ZOOM_MAX = 2.8;
let pointerIndicator;
let lastInteraction = 'none';
let lastPointedBodyKey = null;

// 指尖 3D 指示器
function initPointer() {
    pointerIndicator = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.95 })
    );
    pointerIndicator.visible = false;
    scene.add(pointerIndicator);
}
initPointer();

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const targetPointerNDC = new THREE.Vector2();
let hasSmoothedPointer = false;

// 手势分类（返回 'open' | 'fist' | 'point' | 'double' | 'none'）
function classifyGesture(lm) {
    const wrist = lm[0], palm = lm[9];
    const tips = [lm[8], lm[12], lm[16], lm[20]];

    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

    const fingerDists = tips.map(t => dist(t, palm));
    const avg = fingerDists.reduce((a, b) => a + b, 0) / 4;

    const indexExtended = dist(lm[8], wrist) > dist(lm[5], wrist) * 1.55;
    const middleExtended = dist(lm[12], wrist) > dist(lm[9], wrist) * 1.45;

    const ringAndPinkyCurled =
        fingerDists[2] < dist(lm[13], wrist) * 1.15 &&
        fingerDists[3] < dist(lm[17], wrist) * 1.15;
    const middleCurled = fingerDists[1] < dist(lm[9], wrist) * 1.15;

    const thumbCurled = dist(lm[4], palm) < dist(lm[2], wrist) * 1.2;

    if (indexExtended && middleExtended && ringAndPinkyCurled) return 'double';
    if (indexExtended && middleCurled && ringAndPinkyCurled) return 'point';
    if (avg > 0.20 && dist(lm[4], palm) > 0.11) return 'open';
    if (avg < 0.14 && thumbCurled) return 'fist';
    return 'none';
}

function onHandResults(results) {
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        pointerIndicator.visible = false;
        hasSmoothedPointer = false;
        lastInteraction = 'none';
        lastPointedBodyKey = null;
        return;
    }

    let zoomDirection = 0;
    let pointerHand = null;
    let pointerGesture = 'none';

    for (let handIndex = 0; handIndex < results.multiHandLandmarks.length; handIndex++) {
        const lm = results.multiHandLandmarks[handIndex];
        const gesture = classifyGesture(lm);

        if (typeof drawConnectors !== 'undefined' && typeof HAND_CONNECTIONS !== 'undefined') {
            drawConnectors(overlayCtx, lm, HAND_CONNECTIONS, { color: '#4a9eff', lineWidth: 2 });
            drawLandmarks(overlayCtx, lm, { color: '#ffaa44', lineWidth: 1, radius: 2.5 });
        }

        if (gesture === 'open') zoomDirection++;
        if (gesture === 'fist') zoomDirection--;

        if (gesture === 'point' || gesture === 'double') {
            pointerHand = lm;
            pointerGesture = gesture;
        }
    }

    // 单手张开放大，握拳缩小。
    zoomFactor = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomFactor + zoomDirection * 0.022));
    updateOrthographicZoom();

    // --- 单指选中，双指关闭信息 ---
    const interaction = pointerHand ? `${pointerGesture}` : 'none';
    if (pointerHand) {
        // MediaPipe 坐标 x 需镜像
        const sx = 1 - pointerHand[8].x;
        const sy = pointerHand[8].y;

        // 映射到 NDC
        targetPointerNDC.set((sx - 0.5) * 2, -(sy - 0.5) * 2);
        if (hasSmoothedPointer) {
            pointerNDC.lerp(targetPointerNDC, 0.45);
        } else {
            pointerNDC.copy(targetPointerNDC);
            hasSmoothedPointer = true;
        }

        // 与选中射线共线，确保可见指针和实际命中位置一致。
        raycaster.setFromCamera(pointerNDC, camera);
        pointerIndicator.position.copy(raycaster.ray.origin)
            .addScaledVector(raycaster.ray.direction, 10);
        pointerIndicator.visible = true;

        if (pointerGesture === 'double' && interaction !== lastInteraction) {
            hideInfo();
            lastPointedBodyKey = null;
        } else if (pointerGesture === 'point') {
            raycaster.setFromCamera(pointerNDC, camera);
            const planetHits = raycaster.intersectObjects(clickableMeshes, false);
            const constellationHits = raycaster.intersectObjects(constellationClickableMeshes, false);

            const planetHit = planetHits[0] ?? null;
            const constellationHit = constellationHits[0] ?? null;
            let pointedKey = null;
            let pointedData = null;

            if (planetHit) {
                pointedKey = `planet:${planetHit.object.userData.bodyKey}`;
                pointedData = planetHit.object.userData;
            }

            if (constellationHit && constellationHit.distance < (planetHit?.distance ?? Infinity)) {
                const name = constellationHit.object.userData.constellationName;
                pointedKey = `constellation:${name}`;
                pointedData = { name, info: CONSTELLATION_INFO[name] };
            }

            if (pointedKey && pointedKey !== lastPointedBodyKey) {
                showInfo(pointedData);
            }
            lastPointedBodyKey = pointedKey;
        } else {
            lastPointedBodyKey = null;
        }
    } else {
        pointerIndicator.visible = false;
            hasSmoothedPointer = false;
        lastPointedBodyKey = null;
    }
    lastInteraction = interaction;
}

// ============================================================
// 6. 信息面板
// ============================================================
const panel = document.getElementById('info-panel');
const titleEl = document.getElementById('info-title');
const contentEl = document.getElementById('info-content');

function showInfo(data) {
    titleEl.textContent = data.name;
    let html = '';
    for (const [k, v] of Object.entries(data.info || {})) {
        html += `<div class="field"><span class="label">${k}</span><span class="value">${v}</span></div>`;
    }
    contentEl.innerHTML = html;
    panel.classList.remove('hidden');
}

function hideInfo() {
    panel.classList.add('hidden');
}

// ============================================================
// 7. 动画循环
// ============================================================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();

    for (const p of planets) {
        p.angle += p.data.speed * delta;
        p.mesh.position.x = Math.cos(p.angle) * p.data.distance;
        p.mesh.position.z = Math.sin(p.angle) * p.data.distance;
        p.mesh.rotation.y += 0.005;
    }

    const sun = clickableMeshes.find(m => m.userData.bodyKey === 'sun');
    if (sun) sun.rotation.y += 0.001;

    renderer.render(scene, camera);
}
animate();

// ============================================================
// 8. 窗口自适应
// ============================================================
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateOrthographicZoom();
});

// ============================================================
// 9. 启动 MediaPipe Hands
// ============================================================
async function initHandTracking() {
    overlayCanvas.width = 320;
    overlayCanvas.height = 240;

    const hands = new Hands({
        locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${f}`
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.6
    });

    hands.onResults(onHandResults);

    const cam = new Camera(videoEl, {
        onFrame: async () => { await hands.send({ image: videoEl }); },
        width: 640,
        height: 480
    });

    try {
        await cam.start();
        loadingEl.classList.add('fade-out');
        setTimeout(() => loadingEl.style.display = 'none', 700);
    } catch (e) {
        loadingEl.textContent = '摄像头无法访问，请检查权限后刷新。';
        console.error(e);
    }
}

setTimeout(initHandTracking, 800);

// ============================================================
// 星座资料与可点击区域
// ============================================================
const constellationClickableMeshes = [];

const CONSTELLATION_INFO = {
    '大熊座': { '拉丁名': 'Ursa Major', '主要恒星': '北斗七星', '亮度最强星': '玉衡（Alioth）', '季节': '北天常见春季星座', '神话': '希腊神话中的卡利斯托' },
    '小熊座': { '拉丁名': 'Ursa Minor', '主要恒星': '勾陈一（北极星）', '亮度最强星': '勾陈一', '季节': '北天全年可见', '神话': '与大熊座相关的极北星座' },
    '仙后座': { '拉丁名': 'Cassiopeia', '主要恒星': '王良四颗星组成W形', '亮度最强星': '王良四', '季节': '北天秋季最显著', '神话': '自负的埃塞俄比亚王后' },
    '仙女座': { '拉丁名': 'Andromeda', '主要恒星': '仙女座α星及M31', '亮度最强星': '壁宿二', '著名天体': '仙女座星系M31', '神话': '被海怪追赶的公主' },
    '英仙座': { '拉丁名': 'Perseus', '主要恒星': '大陵五、英仙座α', '亮度最强星': 'Mirfak', '著名天体': '英仙座双星团', '神话': '斩杀美杜莎的英雄' },
    '天鹅座': { '拉丁名': 'Cygnus', '主要恒星': '天津四、辇道增七', '亮度最强星': '天津四', '著名天体': '北美洲星云', '神话': '天鹅形状的北十字' },
    '天琴座': { '拉丁名': 'Lyra', '主要恒星': '织女一、天琴座β', '亮度最强星': '织女一', '著名天体': '环状星云M57', '神话': '俄耳甫斯的竖琴' },
    '天鹰座': { '拉丁名': 'Aquila', '主要恒星': '牛郎星（河鼓二）', '亮度最强星': '牛郎星', '著名天体': '夏季三角成员', '神话': '宙斯的神鹰' },
    '海豚座': { '拉丁名': 'Delphinus', '主要恒星': '瓠瓜一至瓠瓜四', '亮度最强星': '瓠瓜一', '形状': '小巧菱形', '神话': '拯救诗人的海豚' },
    '飞马座': { '拉丁名': 'Pegasus', '主要恒星': '飞马四边形', '亮度最强星': '室宿一', '季节': '秋季大四边形', '神话': '带翼神马' },
    '白羊座': { '拉丁名': 'Aries', '主要恒星': '娄宿一、娄宿二、娄宿三', '亮度最强星': '娄宿三', '黄道星座': '是', '神话': '金羊毛中的白羊' },
    '金牛座': { '拉丁名': 'Taurus', '主要恒星': '毕宿五、昴星团', '亮度最强星': '毕宿五', '著名天体': '昴星团、M1蟹状星云', '黄道星座': '是' },
    '猎户座': { '拉丁名': 'Orion', '主要恒星': '参宿四、参宿七、参宿三星', '亮度最强星': '参宿七', '著名天体': '猎户座大星云M42', '神话': '希腊神话中的猎人' },
    '双子座': { '拉丁名': 'Gemini', '主要恒星': '北河二、北河三', '亮度最强星': '北河二', '黄道星座': '是', '神话': '孪生兄弟卡斯托耳与波吕克斯' },
    '巨蟹座': { '拉丁名': 'Cancer', '主要恒星': '鬼宿星团', '亮度最强星': '鬼宿', '著名天体': '蜂巢星团M44', '黄道星座': '是' },
    '狮子座': { '拉丁名': 'Leo', '主要恒星': '轩辕十四、五帝座一', '亮度最强星': '轩辕十四', '著名流星雨': '狮子座流星雨', '黄道星座': '是' },
    '室女座': { '拉丁名': 'Virgo', '主要恒星': '角宿一', '亮度最强星': '角宿一', '著名天体': '室女座星系团', '黄道星座': '是' },
    '牧夫座': { '拉丁名': 'Bootes', '主要恒星': '大角星、牧夫座北斗', '亮度最强星': '大角星', '季节': '春季夜空显著', '神话': '牧牛人与园丁形象' },
    '北冕座': { '拉丁名': 'Corona Borealis', '主要恒星': '贯索四', '亮度最强星': '贯索四', '形状': '半圆形宝石冠', '神话': '酒神的王冠' },
    '天蝎座': { '拉丁名': 'Scorpius', '主要恒星': '心宿二、尾宿八', '亮度最强星': '心宿二', '著名天体': 'M4球状星团', '黄道星座': '是' }
};

// ============================================================
// 周边星座连线与名称标记
// ============================================================
function createConstellationText(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 32px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#78b4ff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#d9edff';
    ctx.fillText(text, 128, 32);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false }));
    sprite.scale.set(18, 4.5, 1);
    sprite.renderOrder = 10;
    return sprite;
}

function createConstellations() {
    const constellations = [
        { name:'大熊座', center:[-74,78], points:[[-94,82],[-86,76],[-76,72],[-65,68],[-55,73],[-46,64],[-57,58]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2]] },
        { name:'小熊座', center:[-76,48], points:[[-94,52],[-86,58],[-78,52],[-70,46],[-61,38],[-69,31],[-78,35]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2]] },
        { name:'仙后座', center:[-50,92], points:[[-70,96],[-60,84],[-50,94],[-40,82],[-30,92]], links:[[0,1],[1,2],[2,3],[3,4]] },
        { name:'仙女座', center:[5,91], points:[[-14,94],[0,88],[12,82],[25,75],[38,67],[50,72]], links:[[0,1],[1,2],[2,3],[3,4],[4,5]] },
        { name:'英仙座', center:[34,78], points:[[18,86],[30,78],[42,70],[54,62],[65,68],[57,54]], links:[[0,1],[1,2],[2,3],[3,4],[2,5]] },
        { name:'天鹅座', center:[72,80], points:[[72,96],[72,84],[72,72],[72,60],[56,76],[88,68]], links:[[0,1],[1,2],[2,3],[2,4],[2,5]] },
        { name:'天琴座', center:[86,58], points:[[76,64],[82,54],[92,50],[98,60],[88,68]], links:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,4]] },
        { name:'天鹰座', center:[78,34], points:[[70,46],[78,38],[86,32],[94,24],[82,22],[68,28]], links:[[0,1],[1,2],[2,3],[2,4],[4,5],[5,1]] },
        { name:'海豚座', center:[54,42], points:[[46,46],[52,40],[58,44],[62,36],[54,32],[48,36]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]] },
        { name:'飞马座', center:[88,6], points:[[72,-4],[88,4],[98,-8],[82,-18],[66,-12],[52,-4]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,3]] },
        { name:'白羊座', center:[70,-28], points:[[58,-22],[66,-28],[76,-36],[86,-30],[92,-20]], links:[[0,1],[1,2],[2,3],[3,4]] },
        { name:'金牛座', center:[48,-55], points:[[32,-48],[42,-54],[52,-58],[62,-52],[58,-68],[48,-76],[38,-68]], links:[[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[6,1],[1,4]] },
        { name:'猎户座', center:[18,-73], points:[[4,-86],[20,-82],[34,-88],[10,-68],[20,-62],[30,-68],[20,-50],[32,-46],[8,-46]], links:[[0,1],[1,2],[0,4],[1,4],[2,5],[4,5],[4,6],[5,6],[6,7],[6,8],[1,3],[3,4]] },
        { name:'双子座', center:[-22,-70], points:[[-38,-82],[-30,-70],[-24,-58],[-18,-46],[-10,-58],[-4,-70],[-12,-82]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[2,4],[1,4]] },
        { name:'巨蟹座', center:[-52,-78], points:[[-68,-72],[-60,-80],[-50,-74],[-42,-82],[-36,-72],[-48,-64]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,5]] },
        { name:'狮子座', center:[-78,-52], points:[[-94,-58],[-84,-64],[-72,-58],[-62,-64],[-54,-54],[-62,-42],[-74,-46],[-86,-42]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,1],[6,1],[2,6]] },
        { name:'室女座', center:[-86,-18], points:[[-96,-28],[-88,-20],[-78,-12],[-68,-18],[-74,-30],[-86,-34],[-94,-42]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[5,1],[1,4]] },
        { name:'牧夫座', center:[-82,12], points:[[-96,4],[-86,12],[-76,20],[-64,16],[-68,4],[-80,-4],[-92,-2]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[1,4]] },
        { name:'北冕座', center:[-58,24], points:[[-68,28],[-62,34],[-54,38],[-46,32],[-40,24],[-48,18],[-58,20]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]] },
        { name:'天蝎座', center:[-42,50], points:[[-62,58],[-54,52],[-46,48],[-38,42],[-32,34],[-36,26],[-28,18],[-20,12]], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]] }
    ];

    for (const constellation of constellations) {
        const positions = constellation.points.map(([x,z]) => new THREE.Vector3(x,0.8,z));
        positions.forEach(position => {
            const star = new THREE.Mesh(new THREE.SphereGeometry(0.42,12,12), new THREE.MeshBasicMaterial({color:0xd7efff}));
            star.position.copy(position);
            scene.add(star);
            const glow = new THREE.Mesh(new THREE.SphereGeometry(0.78,12,12), new THREE.MeshBasicMaterial({color:0x72b9ff,transparent:true,opacity:0.18,depthWrite:false}));
            glow.position.copy(position);
            scene.add(glow);
        });
        for (const [from,to] of constellation.links) {
            const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([positions[from].clone(),positions[to].clone()]), new THREE.LineBasicMaterial({color:0x75aee8,transparent:true,opacity:0.72,depthTest:false}));
            line.renderOrder = 8;
            scene.add(line);
        }

        const hitArea = new THREE.Mesh(new THREE.SphereGeometry(7.5,16,16), new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
        hitArea.position.set(constellation.center[0],1.5,constellation.center[1]);
        hitArea.userData.constellationName = constellation.name;
        constellationClickableMeshes.push(hitArea);
        scene.add(hitArea);

        const label = createConstellationText(constellation.name);
        label.position.set(constellation.center[0],3,constellation.center[1]);
        scene.add(label);
    }
}

createConstellations();