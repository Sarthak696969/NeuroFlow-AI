import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { MoodType } from '@/lib/game-store';

interface City3DProps {
  mood: MoodType;
}

export default function City3D({ mood }: City3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(20, 18, 35);
    camera.lookAt(0, 5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setClearColor(0xffffff, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Mood themes
    const moodThemes: Record<MoodType, {
      sky: string;
      ground: number;
      buildingColors: number[];
      roadColor: number;
      parkColor: number;
      lightColor: number;
      lightIntensity: number;
      accentColor: number;
    }> = {
      calm: {
        sky: '#d4e5f7',
        ground: 0x9aca7c,
        buildingColors: [0xa8d5ba, 0xb3d9e8, 0x9fc9db, 0xb8e0d2],
        roadColor: 0x999999,
        parkColor: 0x7ec850,
        lightColor: 0xffffcc,
        lightIntensity: 0.75,
        accentColor: 0x4da6ff,
      },
      happy: {
        sky: '#fffacd',
        ground: 0xf5e6b3,
        buildingColors: [0xffd700, 0xffed4e, 0xffe5a8, 0xffd966],
        roadColor: 0x666666,
        parkColor: 0x90ee90,
        lightColor: 0xffffff,
        lightIntensity: 1.1,
        accentColor: 0xffab00,
      },
      stressed: {
        sky: '#505050',
        ground: 0x8b8680,
        buildingColors: [0xa9a9a9, 0x808080, 0x696969, 0x7f7f7f],
        roadColor: 0x555555,
        parkColor: 0x6b8e23,
        lightColor: 0xdddddd,
        lightIntensity: 0.65,
        accentColor: 0x888888,
      },
      sad: {
        sky: '#3a4457',
        ground: 0x5a6c7d,
        buildingColors: [0x36648b, 0x4a708b, 0x2f4f6f, 0x4a6b99],
        roadColor: 0x333333,
        parkColor: 0x228b22,
        lightColor: 0x6495ed,
        lightIntensity: 0.5,
        accentColor: 0x4d94d9,
      },
      excited: {
        sky: '#ffb6d9',
        ground: 0xff85c1,
        buildingColors: [0xff1493, 0xff6347, 0xff4500, 0xff69b4],
        roadColor: 0xff1493,
        parkColor: 0xffb6c1,
        lightColor: 0xffffff,
        lightIntensity: 1.3,
        accentColor: 0xff0080,
      },
    };

    const theme = moodThemes[mood];
    scene.background = new THREE.Color(theme.sky);

    // Lighting
    const ambientLight = new THREE.AmbientLight(theme.lightColor, theme.lightIntensity * 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, theme.lightIntensity * 1.0);
    directionalLight.position.set(40, 50, 40);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 4096;
    directionalLight.shadow.mapSize.height = 4096;
    directionalLight.shadow.camera.left = -80;
    directionalLight.shadow.camera.right = 80;
    directionalLight.shadow.camera.top = 80;
    directionalLight.shadow.camera.bottom = -80;
    directionalLight.shadow.camera.far = 150;
    scene.add(directionalLight);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(150, 150);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: theme.ground,
      roughness: 0.85,
    });
    const ground = new THREE.Mesh(groundGeo, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Building generator
    const createBuilding = (x: number, z: number, w: number, d: number, h: number, colorIdx: number) => {
      const color = theme.buildingColors[colorIdx % theme.buildingColors.length];
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.5,
        metalness: 0.15,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      // Windows
      const windowSize = 0.25;
      const windowSpacing = 0.8;
      const cols = Math.floor(w / windowSpacing);
      const rows = Math.floor(h / windowSpacing);

      for (let row = 0; row < rows - 1; row++) {
        for (let col = 0; col < cols - 1; col++) {
          const windowGeo = new THREE.BoxGeometry(windowSize, windowSize, 0.05);
          const windowMat = new THREE.MeshBasicMaterial({ color: 0xffffdd });
          const window = new THREE.Mesh(windowGeo, windowMat);
          window.position.set(
            -w / 2 + (col + 0.5) * windowSpacing,
            h / 2 - (row + 1) * windowSpacing,
            d / 2 + 0.03
          );
          mesh.add(window);
        }
      }
    };

    // Road builder
    const createRoad = (x: number, z: number, w: number, d: number) => {
      const geo = new THREE.PlaneGeometry(w, d);
      const mat = new THREE.MeshStandardMaterial({
        color: theme.roadColor,
        roughness: 0.9,
      });
      const road = new THREE.Mesh(geo, mat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(x, 0.02, z);
      road.receiveShadow = true;
      scene.add(road);
    };

    // Park builder
    const createPark = (x: number, z: number, size: number) => {
      const geo = new THREE.PlaneGeometry(size, size);
      const mat = new THREE.MeshStandardMaterial({
        color: theme.parkColor,
        roughness: 0.7,
      });
      const park = new THREE.Mesh(geo, mat);
      park.rotation.x = -Math.PI / 2;
      park.position.set(x, 0.03, z);
      park.receiveShadow = true;
      scene.add(park);

      // Trees scattered in park
      const treeCount = Math.floor(size / 3);
      for (let i = 0; i < treeCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * (size / 3);
        const tx = x + Math.cos(angle) * radius;
        const tz = z + Math.sin(angle) * radius;

        const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 4, 8);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x654321 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(tx, 2, tz);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        scene.add(trunk);

        const foliageGeo = new THREE.SphereGeometry(2.5, 8, 8);
        const foliageMat = new THREE.MeshStandardMaterial({ color: theme.parkColor });
        const foliage = new THREE.Mesh(foliageGeo, foliageMat);
        foliage.position.set(tx, 5, tz);
        foliage.castShadow = true;
        foliage.receiveShadow = true;
        scene.add(foliage);
      }
    };

    // Street lights
    const createStreetLight = (x: number, z: number) => {
      const poleGeo = new THREE.CylinderGeometry(0.1, 0.15, 5, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, 2.5, z);
      pole.castShadow = true;
      scene.add(pole);

      const lightGeo = new THREE.BoxGeometry(0.6, 0.4, 0.3);
      const lightMat = new THREE.MeshBasicMaterial({ color: theme.accentColor });
      const light = new THREE.Mesh(lightGeo, lightMat);
      light.position.set(x, 5.2, z);
      scene.add(light);

      const pointLight = new THREE.PointLight(theme.accentColor, 1.2, 25);
      pointLight.position.set(x, 5.2, z);
      pointLight.castShadow = true;
      scene.add(pointLight);
    };

    // ===== REAL CITY LAYOUT =====
    
    // Downtown towers (dense cluster)
    createBuilding(-12, -15, 6, 6, 25, 0);
    createBuilding(-2, -15, 7, 7, 30, 1);
    createBuilding(10, -15, 6, 6, 28, 2);
    createBuilding(-7, -8, 5, 5, 22, 3);
    createBuilding(5, -8, 5, 5, 24, 0);

    // Mid-rise business district
    createBuilding(-20, -5, 5, 5, 16, 1);
    createBuilding(-12, -5, 5, 5, 14, 2);
    createBuilding(-4, -5, 5, 5, 15, 3);
    createBuilding(6, -5, 5, 5, 13, 0);
    createBuilding(14, -5, 5, 5, 15, 1);

    // Residential blocks (left)
    createBuilding(-28, 3, 4, 4, 10, 2);
    createBuilding(-22, 3, 4, 4, 11, 3);
    createBuilding(-16, 3, 4, 4, 9, 0);

    // Residential blocks (right)
    createBuilding(20, 3, 4, 4, 10, 1);
    createBuilding(26, 3, 4, 4, 12, 2);
    createBuilding(32, 3, 4, 4, 9, 3);

    // Mixed neighborhood
    createBuilding(-30, 12, 4, 4, 8, 0);
    createBuilding(-24, 12, 4, 4, 10, 1);
    createBuilding(-18, 12, 4, 4, 7, 2);
    createBuilding(-12, 12, 4, 4, 9, 3);
    createBuilding(-6, 12, 4, 4, 8, 0);
    createBuilding(0, 12, 4, 4, 10, 1);
    createBuilding(6, 12, 4, 4, 8, 2);
    createBuilding(12, 12, 4, 4, 9, 3);
    createBuilding(18, 12, 4, 4, 7, 0);
    createBuilding(24, 12, 4, 4, 10, 1);
    createBuilding(30, 12, 4, 4, 8, 2);

    // Far neighborhood
    createBuilding(-26, 24, 4, 4, 9, 2);
    createBuilding(-18, 24, 4, 4, 8, 3);
    createBuilding(-10, 24, 4, 4, 10, 0);
    createBuilding(2, 24, 4, 4, 8, 1);
    createBuilding(10, 24, 4, 4, 9, 2);
    createBuilding(18, 24, 4, 4, 7, 3);
    createBuilding(26, 24, 4, 4, 9, 0);

    // Roads main grid
    createRoad(0, 0, 100, 6);       // Main horizontal
    createRoad(0, 10, 100, 5);      // Secondary horizontal
    createRoad(0, 20, 100, 5);      // Tertiary horizontal
    createRoad(-15, 5, 8, 50);      // Left vertical
    createRoad(0, 5, 8, 50);        // Center vertical
    createRoad(15, 5, 8, 50);       // Right vertical

    // Parks
    createPark(-35, 0, 12);         // Large central park (left)
    createPark(38, -5, 10);         // Park (right)
    createPark(0, -30, 15);         // Downtown park

    // Street lights
    for (let i = -40; i <= 40; i += 6) {
      createStreetLight(i, -18);
      createStreetLight(i, 16);
      createStreetLight(i, 28);
    }

    for (let i = -25; i <= 25; i += 8) {
      createStreetLight(-18, i);
      createStreetLight(18, i);
    }

    // Animation
    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.004;

      // Smooth camera orbit
      camera.position.x = 20 + Math.sin(time) * 8;
      camera.position.z = 35 + Math.cos(time) * 8;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current?.contains(renderer.domElement)) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [mood]);

  return <div ref={containerRef} className="w-full h-full" />;
}
