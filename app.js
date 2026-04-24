// 行星数据配置
const planetData = {
    sun: {
        name: '太阳',
        size: 5,
        color: 0xffaa00,
        emissive: 0xffaa00,
        position: { x: 0, y: 0, z: 0 },
        rotationSpeed: 0.002,
        diameter: '1,392,700 km',
        distance: '0 km（中心）',
        orbitPeriod: '无（恒星）',
        rotationPeriod: '约25天（赤道）',
        features: '太阳是太阳系的中心恒星，是一颗黄矮星。它的质量占太阳系总质量的99.86%，为地球提供光和热。太阳表面温度约为5,500°C，核心温度高达1,500万°C。'
    },
    mercury: {
        name: '水星',
        size: 0.5,
        color: 0x8c7853,
        orbitRadius: 15,
        orbitSpeed: 0.02,
        rotationSpeed: 0.004,
        diameter: '4,879 km',
        distance: '5790万 km',
        orbitPeriod: '约88天',
        rotationPeriod: '约59天',
        features: '水星是太阳系中最小的行星，也是离太阳最近的行星。它没有大气层，表面布满陨石坑，温差极大：白天可达430°C，夜晚降至-180°C。'
    },
    venus: {
        name: '金星',
        size: 0.9,
        color: 0xffc649,
        orbitRadius: 22,
        orbitSpeed: 0.015,
        rotationSpeed: 0.002,
        diameter: '12,104 km',
        distance: '1.082亿 km',
        orbitPeriod: '约225天',
        rotationPeriod: '约243天（逆向自转）',
        features: '金星是太阳系中最热的行星，表面温度可达465°C。它有浓厚的二氧化碳大气层，产生极端的温室效应。金星的自转方向与其他行星相反。'
    },
    earth: {
        name: '地球',
        size: 1,
        color: 0x4a9eff,
        orbitRadius: 30,
        orbitSpeed: 0.01,
        rotationSpeed: 0.01,
        diameter: '12,742 km',
        distance: '1.496亿 km',
        orbitPeriod: '约365.25天',
        rotationPeriod: '约24小时',
        features: '地球是太阳系中唯一已知存在生命的行星。它有液态水、适宜的温度和保护生命的大气层。地球71%的表面被水覆盖，呈现美丽的蓝色。'
    },
    mars: {
        name: '火星',
        size: 0.7,
        color: 0xcd5c5c,
        orbitRadius: 40,
        orbitSpeed: 0.008,
        rotationSpeed: 0.009,
        diameter: '6,779 km',
        distance: '2.279亿 km',
        orbitPeriod: '约687天',
        rotationPeriod: '约24.6小时',
        features: '火星被称为"红色星球"，因为其表面富含氧化铁。它有太阳系中最大的火山（奥林帕斯山）和最深的峡谷（水手谷）。火星是人类探索的重要目标。'
    },
    moon: {
        name: '月球',
        size: 0.27,
        color: 0xd3d3d3,
        orbitRadius: 3,
        orbitSpeed: 0.05,
        rotationSpeed: 0.05,
        diameter: '3,474 km',
        distance: '38.4万 km（距地球）',
        orbitPeriod: '约27.3天',
        rotationPeriod: '约27.3天（潮汐锁定）',
        features: '月球是地球唯一的天然卫星，也是太阳系中第五大的卫星。它的表面布满陨石坑，没有大气层。月球的引力导致地球上的潮汐现象。'
    }
};

// 全局变量
let scene, camera, renderer, controls;
let sun, sunLight, sunGlow;
let planets = [];
let moon;
let earthGroup;
let stars;
let raycaster, mouse;
let selectedPlanet = null;

// 初始化
function init() {
    // 创建场景
    scene = new THREE.Scene();
    
    // 创建相机
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 30, 80);
    camera.lookAt(0, 0, 0);
    
    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('container').appendChild(renderer.domElement);
    
    // 创建轨道控制器
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 20;
    controls.maxDistance = 200;
    controls.enablePan = false;
    
    // 初始化射线投射器和鼠标向量
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    // 创建太阳
    createSun();
    
    // 创建行星
    createPlanets();
    
    // 创建星空背景
    createStars();
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0x333333);
    scene.add(ambientLight);
    
    // 事件监听
    window.addEventListener('resize', onWindowResize, false);
    renderer.domElement.addEventListener('click', onMouseClick, false);
    
    // 信息面板关闭按钮
    document.getElementById('close-panel').addEventListener('click', hideInfoPanel);
    
    // 开始动画
    animate();
}

// 创建太阳
function createSun() {
    // 太阳主体
    const sunGeometry = new THREE.SphereGeometry(planetData.sun.size, 64, 64);
    const sunMaterial = new THREE.MeshBasicMaterial({
        color: planetData.sun.color
    });
    sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.set(planetData.sun.position.x, planetData.sun.position.y, planetData.sun.position.z);
    sun.userData = { type: 'planet', data: planetData.sun };
    scene.add(sun);
    
    // 太阳光晕
    const glowGeometry = new THREE.SphereGeometry(planetData.sun.size * 1.5, 64, 64);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffff00,
        transparent: true,
        opacity: 0.3
    });
    sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(sunGlow);
    
    // 太阳光点光源
    sunLight = new THREE.PointLight(0xffffff, 2, 200);
    sunLight.position.set(0, 0, 0);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);
    
    // 太阳光晕粒子效果
    const sunParticlesGeometry = new THREE.SphereGeometry(planetData.sun.size * 1.3, 32, 32);
    const sunParticlesMaterial = new THREE.MeshBasicMaterial({
        color: 0xffdd00,
        transparent: true,
        opacity: 0.2,
        wireframe: true
    });
    const sunParticles = new THREE.Mesh(sunParticlesGeometry, sunParticlesMaterial);
    scene.add(sunParticles);
}

// 创建行星
function createPlanets() {
    const planetKeys = ['mercury', 'venus', 'earth', 'mars'];
    
    planetKeys.forEach(key => {
        const data = planetData[key];
        
        // 创建轨道
        const orbitGeometry = new THREE.RingGeometry(
            data.orbitRadius - 0.05,
            data.orbitRadius + 0.05,
            128
        );
        const orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0x444444,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
        orbit.rotation.x = Math.PI / 2;
        scene.add(orbit);
        
        // 创建行星
        const planetGeometry = new THREE.SphereGeometry(data.size, 32, 32);
        const planetMaterial = new THREE.MeshPhongMaterial({
            color: data.color,
            shininess: 30
        });
        const planet = new THREE.Mesh(planetGeometry, planetMaterial);
        planet.castShadow = true;
        planet.receiveShadow = true;
        planet.userData = { type: 'planet', data: data, angle: Math.random() * Math.PI * 2 };
        
        // 如果是地球，创建地球组并添加月球
        if (key === 'earth') {
            earthGroup = new THREE.Group();
            earthGroup.add(planet);
            
            // 创建月球轨道
            const moonOrbitGeometry = new THREE.RingGeometry(
                planetData.moon.orbitRadius - 0.02,
                planetData.moon.orbitRadius + 0.02,
                64
            );
            const moonOrbitMaterial = new THREE.MeshBasicMaterial({
                color: 0x666666,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.3
            });
            const moonOrbit = new THREE.Mesh(moonOrbitGeometry, moonOrbitMaterial);
            moonOrbit.rotation.x = Math.PI / 2;
            earthGroup.add(moonOrbit);
            
            // 创建月球
            const moonGeometry = new THREE.SphereGeometry(planetData.moon.size, 16, 16);
            const moonMaterial = new THREE.MeshPhongMaterial({
                color: planetData.moon.color,
                shininess: 10
            });
            moon = new THREE.Mesh(moonGeometry, moonMaterial);
            moon.castShadow = true;
            moon.receiveShadow = true;
            moon.userData = { type: 'planet', data: planetData.moon, angle: Math.random() * Math.PI * 2 };
            earthGroup.add(moon);
            
            planets.push(planet);
            planets.push(moon);
            scene.add(earthGroup);
        } else {
            planets.push(planet);
            scene.add(planet);
        }
    });
}

// 创建星空背景
function createStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 10000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount * 3; i += 3) {
        // 随机位置，在一个大球体内
        const radius = 200 + Math.random() * 300;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        positions[i] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = radius * Math.cos(phi);
        
        // 星星颜色，大部分是白色，少量是蓝色或黄色
        const colorChoice = Math.random();
        if (colorChoice < 0.7) {
            // 白色
            colors[i] = 1;
            colors[i + 1] = 1;
            colors[i + 2] = 1;
        } else if (colorChoice < 0.85) {
            // 蓝色
            colors[i] = 0.8;
            colors[i + 1] = 0.9;
            colors[i + 2] = 1;
        } else {
            // 黄色
            colors[i] = 1;
            colors[i + 1] = 0.95;
            colors[i + 2] = 0.8;
        }
    }
    
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });
    
    stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

// 窗口大小调整
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// 鼠标点击事件
function onMouseClick(event) {
    // 计算鼠标在标准化设备坐标中的位置
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // 更新射线
    raycaster.setFromCamera(mouse, camera);
    
    // 检测与所有行星的交集
    const allPlanets = [sun, ...planets];
    const intersects = raycaster.intersectObjects(allPlanets);
    
    if (intersects.length > 0) {
        const clickedObject = intersects[0].object;
        if (clickedObject.userData && clickedObject.userData.type === 'planet') {
            showInfoPanel(clickedObject.userData.data);
            selectedPlanet = clickedObject;
        }
    }
}

// 显示信息面板
function showInfoPanel(data) {
    const panel = document.getElementById('info-panel');
    document.getElementById('planet-name').textContent = data.name;
    document.getElementById('planet-diameter').textContent = data.diameter;
    document.getElementById('planet-distance').textContent = data.distance;
    document.getElementById('planet-orbit').textContent = data.orbitPeriod;
    document.getElementById('planet-rotation').textContent = data.rotationPeriod;
    document.getElementById('planet-features').textContent = data.features;
    
    panel.classList.remove('hidden');
}

// 隐藏信息面板
function hideInfoPanel() {
    const panel = document.getElementById('info-panel');
    panel.classList.add('hidden');
    selectedPlanet = null;
}

// 动画循环
function animate() {
    requestAnimationFrame(animate);
    
    // 更新控制器
    controls.update();
    
    // 太阳自转
    sun.rotation.y += planetData.sun.rotationSpeed;
    sunGlow.rotation.y += planetData.sun.rotationSpeed * 0.5;
    
    // 更新行星位置和自转
    planets.forEach(planet => {
        if (planet === moon) {
            // 月球绕地球转
            planet.userData.angle += planetData.moon.orbitSpeed;
            planet.position.x = Math.cos(planet.userData.angle) * planetData.moon.orbitRadius;
            planet.position.z = Math.sin(planet.userData.angle) * planetData.moon.orbitRadius;
            planet.rotation.y += planetData.moon.rotationSpeed;
        } else if (planet.userData.data.name === '地球') {
            // 地球的位置更新在地球组中处理
        } else {
            // 其他行星绕太阳转
            planet.userData.angle += planet.userData.data.orbitSpeed;
            planet.position.x = Math.cos(planet.userData.angle) * planet.userData.data.orbitRadius;
            planet.position.z = Math.sin(planet.userData.angle) * planet.userData.data.orbitRadius;
            planet.rotation.y += planet.userData.data.rotationSpeed;
        }
    });
    
    // 更新地球组位置
    if (earthGroup) {
        const earth = planets.find(p => p.userData.data.name === '地球');
        if (earth) {
            earth.userData.angle += planetData.earth.orbitSpeed;
            earthGroup.position.x = Math.cos(earth.userData.angle) * planetData.earth.orbitRadius;
            earthGroup.position.z = Math.sin(earth.userData.angle) * planetData.earth.orbitRadius;
            earth.rotation.y += planetData.earth.rotationSpeed;
        }
    }
    
    // 选中行星高亮效果
    if (selectedPlanet && selectedPlanet !== sun) {
        const scale = 1 + Math.sin(Date.now() * 0.005) * 0.05;
        selectedPlanet.scale.set(scale, scale, scale);
    }
    
    // 星空缓慢旋转
    stars.rotation.y += 0.0001;
    
    // 渲染场景
    renderer.render(scene, camera);
}

// 启动应用
init();