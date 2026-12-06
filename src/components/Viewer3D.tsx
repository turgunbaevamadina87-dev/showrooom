import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  MeshPhongMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createLabelTexture, drawLabel, type LabelInfo } from '../labelTexture';

interface Props {
  /** Имя модели в public/models (без расширения) */
  modelName: string;
  /** Основной цвет упаковки (материал Body) */
  bodyColor: string;
  /** Цвет крышки/ручки (материал Accent) */
  accentColor: string;
  /** Данные для этикетки (если у модели есть материал Label) */
  label: LabelInfo;
  autoRotate: boolean;
  wireframe: boolean;
  /** Каждое изменение значения сбрасывает камеру в исходное положение */
  resetKey: number;
}

const MODEL_PATH = `${import.meta.env.BASE_URL}models/`; // работает и локально, и на GitHub Pages

/** Материалы и объекты, которые меняются "на лету" без пересоздания сцены */
interface SceneApi {
  body: MeshPhysicalMaterial[];
  accent: MeshPhysicalMaterial[];
  all: MeshPhysicalMaterial[];
  controls: OrbitControls;
  camera: PerspectiveCamera;
  home: { pos: Vector3; target: Vector3 };
  labelCanvas: HTMLCanvasElement;
  labelTexture: CanvasTexture;
}

/** Phong из MTL -> физический материал (глянцевый пластик) */
function toPhysical(src: MeshPhongMaterial, labelTexture: CanvasTexture): MeshPhysicalMaterial {
  const m = new MeshPhysicalMaterial({
    name: src.name,
    color: src.color.clone(),
    roughness: 0.4,
    metalness: 0,
  });
  switch (src.name) {
    case 'Body':
      m.roughness = 0.2;
      m.clearcoat = 1;
      m.clearcoatRoughness = 0.08;
      break;
    case 'Accent':
      m.roughness = 0.28;
      m.clearcoat = 0.8;
      break;
    case 'Label':
      m.roughness = 0.5;
      m.map = labelTexture;
      break;
    case 'Dark':
      m.roughness = 0.5;
      break;
    case 'Bristle':
      m.roughness = 0.75;
      break;
  }
  return m;
}

export default function Viewer3D({ modelName, bodyColor, accentColor, label, autoRotate, wireframe, resetKey }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [progress, setProgress] = useState(0);

  // актуальные значения пропсов для первого применения после загрузки модели
  const latest = useRef({ bodyColor, accentColor, label, autoRotate, wireframe });
  latest.current = { bodyColor, accentColor, label, autoRotate, wireframe };

  // ---------- создание сцены (один раз) ----------
  useEffect(() => {
    const mount = mountRef.current!;
    let disposed = false;
    let raf = 0;

    // Scene
    const scene = new Scene();

    // Camera
    const camera = new PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 1.5, 10);

    // Renderer (alpha — фон рисует CSS-градиент)
    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    mount.appendChild(renderer.domElement);

    // Освещение (чтобы модель не была чёрной)
    scene.add(new AmbientLight(0xffffff, 0.45));
    scene.add(new HemisphereLight(0xffffff, 0xd9c9b8, 0.4));
    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new DirectionalLight(0xfff0dd, 1.4);
    rim.position.set(-6, 3, -5);
    scene.add(rim);
    const fill = new DirectionalLight(0xdde8ff, 0.9);
    fill.position.set(-4, -2, 6);
    scene.add(fill);

    // Окружение для отражений на металле и камне
    const pmrem = new PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 5;
    controls.maxDistance = 16;
    controls.autoRotateSpeed = 2.5;

    // Размер под контейнер
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Текстура этикетки
    const labelCanvas = document.createElement('canvas');
    drawLabel(labelCanvas, latest.current.label);
    const labelTexture = createLabelTexture(labelCanvas);

    // Загрузка модели: сначала .mtl, потом .obj
    const model = new Group();
    scene.add(model);
    const all: MeshPhysicalMaterial[] = [];
    const body: MeshPhysicalMaterial[] = [];
    const accent: MeshPhysicalMaterial[] = [];

    const mtlLoader = new MTLLoader();
    mtlLoader.setPath(MODEL_PATH);
    mtlLoader.load(
      `${modelName}.mtl`,
      (mtl) => {
        mtl.preload();
        const objLoader = new OBJLoader();
        objLoader.setMaterials(mtl);
        objLoader.setPath(MODEL_PATH);
        objLoader.load(
          `${modelName}.obj`,
          (obj) => {
            if (disposed) return;

            obj.traverse((child) => {
              if (!(child instanceof Mesh)) return;
              const replace = (m: Material): MeshPhysicalMaterial => {
                const p = toPhysical(m as MeshPhongMaterial, labelTexture);
                all.push(p);
                if (p.name === 'Body') body.push(p);
                if (p.name === 'Accent') accent.push(p);
                return p;
              };
              child.material = Array.isArray(child.material)
                ? child.material.map(replace)
                : replace(child.material);
            });

            // Центрируем и масштабируем модель
            const box = new Box3().setFromObject(obj);
            const size = box.getSize(new Vector3());
            const center = box.getCenter(new Vector3());
            obj.position.sub(center);
            model.add(obj);
            model.scale.setScalar(5 / Math.max(size.x, size.y, size.z));
            model.rotation.x = 0.1; // лёгкий наклон — видна верхняя часть

            const home = { pos: new Vector3(2.8, 1.8, 9.6), target: new Vector3(0, 0, 0) };
            camera.position.copy(home.pos);
            controls.target.copy(home.target);
            controls.update();

            const api: SceneApi = { body, accent, all, controls, camera, home, labelCanvas, labelTexture };
            apiRef.current = api;

            // применяем актуальные значения пропсов
            const L = latest.current;
            body.forEach((m) => m.color.set(L.bodyColor));
            accent.forEach((m) => m.color.set(L.accentColor));
            controls.autoRotate = L.autoRotate;
            all.forEach((m) => (m.wireframe = L.wireframe));
            setStatus('ready');
          },
          (e) => {
            if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
          },
          () => !disposed && setStatus('error'),
        );
      },
      undefined,
      () => !disposed && setStatus('error'),
    );

    // Цикл анимации
    const tick = () => {
      raf = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    // Очистка (важно для StrictMode и ухода со страницы)
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      model.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      all.forEach((m) => m.dispose());
      labelTexture.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- реакции на изменение пропсов ----------
  useEffect(() => {
    apiRef.current?.body.forEach((m) => m.color.set(bodyColor));
  }, [bodyColor, status]);

  useEffect(() => {
    apiRef.current?.accent.forEach((m) => m.color.set(accentColor));
  }, [accentColor, status]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    drawLabel(api.labelCanvas, label);
    api.labelTexture.needsUpdate = true;
  }, [label, status]);

  useEffect(() => {
    if (apiRef.current) apiRef.current.controls.autoRotate = autoRotate;
  }, [autoRotate, status]);

  useEffect(() => {
    apiRef.current?.all.forEach((m) => (m.wireframe = wireframe));
  }, [wireframe, status]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api || resetKey === 0) return;
    api.camera.position.copy(api.home.pos);
    api.controls.target.copy(api.home.target);
    api.controls.update();
  }, [resetKey]);

  return (
    <div className="viewer">
      <div ref={mountRef} className="viewer__canvas" />
      {status === 'loading' && (
        <div className="viewer__overlay">Загрузка 3D-модели… {progress > 0 && `${progress}%`}</div>
      )}
      {status === 'error' && (
        <div className="viewer__overlay viewer__overlay--error">
          Не удалось загрузить модель. Проверьте файлы {modelName}.obj и {modelName}.mtl в public/models/
        </div>
      )}
      {status === 'ready' && (
        <div className="viewer__hint">Вращайте мышью · колесо — приближение</div>
      )}
    </div>
  );
}
