import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronLeft, ChevronRight, Lock, RotateCw } from 'lucide-react';
import {
  buildSpartanCharacterModel,
  buildSpartanPedestal,
  disposeObject3D,
  type BuiltSpartanModel,
} from '../utils/spartan3DModel';

interface Spartan3DViewerProps {
  tierLevel: number;
  totalTiers: number;
  tierTitle: string;
  spartanName: string;
  isUnlocked: boolean;
  isKratosPreview: boolean;
  minXp: number;
  xpNeeded: number;
  onPrevTier: () => void;
  onNextTier: () => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.45, 1.86, 4.65);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.32, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Spartan3DViewer: React.FC<Spartan3DViewerProps> = ({
  tierLevel,
  totalTiers,
  tierTitle,
  spartanName,
  isUnlocked,
  isKratosPreview,
  minXp,
  xpNeeded,
  onPrevTier,
  onNextTier,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    characterHolder: THREE.Group;
    currentModel: BuiltSpartanModel | null;
    isSoftwareGl: boolean;
    requestRender: () => void;
    renderImmediateIfIdle: () => void;
  } | null>(null);

  // Sync autoSpin ref
  useEffect(() => {
    autoSpinRef.current = autoSpin;
    if (sceneRefs.current) {
      sceneRefs.current.controls.autoRotate = autoSpin;
      sceneRefs.current.requestRender();
    }
  }, [autoSpin]);

  // Initialize Three.js Scene Once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let lastWidth = Math.max(container.clientWidth, 300);
    let lastHeight = Math.max(container.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D Spartan Warrior Canvas — drag to spin 360 degrees'
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(lastWidth, lastHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161412);
    scene.fog = new THREE.FogExp2(0x161412, 0.11);

    // Studio reflection map: full RoomEnvironment PMREM on hardware GPU, fast procedural equirectangular studio map on software WebGL
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let fastEnvTex: THREE.DataTexture | null = null;
    if (isSoftwareGl) {
      const ew = 32;
      const eh = 16;
      const data = new Uint8Array(ew * eh * 4);
      for (let y = 0; y < eh; y++) {
        const v = y / (eh - 1);
        for (let x = 0; x < ew; x++) {
          const idx = (y * ew + x) * 4;
          const warmGlow = v > 0.55 ? 215 : v > 0.35 ? 110 : 48;
          data[idx] = Math.min(255, warmGlow + 22);
          data[idx + 1] = Math.min(255, warmGlow + 8);
          data[idx + 2] = Math.max(20, warmGlow - 12);
          data[idx + 3] = 255;
        }
      }
      fastEnvTex = new THREE.DataTexture(data, ew, eh, THREE.RGBAFormat);
      fastEnvTex.mapping = THREE.EquirectangularReflectionMapping;
      fastEnvTex.colorSpace = THREE.SRGBColorSpace;
      fastEnvTex.needsUpdate = true;
      scene.environment = fastEnvTex;
    } else {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();
    }

    const initialAspect = lastWidth / lastHeight;
    const camera = new THREE.PerspectiveCamera(
      initialAspect < 1 ? 49 : 42,
      initialAspect,
      0.1,
      40
    );
    camera.position.copy(DEFAULT_CAM_POS);

    // 3-Point Warm/Cool Studio Rig
    const hemi = new THREE.HemisphereLight(0xc2d5ef, 0x3b2c20, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.5);
    keyLight.position.set(3.2, 5.2, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 15;
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.8;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe25822, 1.75);
    rimLight.position.set(-2.6, 3.0, -3.5);
    scene.add(rimLight);

    // Temple Stone Floor + Grounded Pedestal
    const floorGeo = new THREE.CircleGeometry(14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1a1714,
      roughness: 0.92,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pedestal = buildSpartanPedestal(maxAniso);
    scene.add(pedestal.group);

    const characterHolder = new THREE.Group();
    scene.add(characterHolder);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 6.0;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.autoRotateSpeed = 2.1;
    controls.update();

    let rafId = 0;
    let timeoutId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTimeMs = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    let warmFrames = 2;

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const nowMs = performance.now();
        lastTimeMs = nowMs;

        let needsAnother = false;

        if (warmFrames > 0) {
          warmFrames -= 1;
          needsAnother = true;
        }

        if (autoSpinRef.current) {
          needsAnother = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsAnother)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    function renderImmediateIfIdle() {
      if (disposed) return;
      if (warmFrames > 0) {
        requestRender();
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      controls.update();
      renderer.render(scene, camera);
      const done = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || autoSpinRef.current)) {
          requestRender();
        }
      };
      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    }

    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 320);
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;
      const nextAspect = w / h;
      camera.fov = nextAspect < 1 ? 49 : 42;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      controls.update();
      renderer.render(scene, camera);
      requestRender();
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
      characterHolder,
      currentModel: null,
      isSoftwareGl,
      requestRender,
      renderImmediateIfIdle,
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.dispose();
      if (sceneRefs.current?.currentModel) {
        disposeObject3D(sceneRefs.current.currentModel.root);
        if (sceneRefs.current.currentModel.auraRing) {
          disposeObject3D(sceneRefs.current.currentModel.auraRing);
        }
      }
      pedestal.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envTarget?.dispose();
      fastEnvTex?.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  // Swap 3D Character Model whenever tierLevel changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    if (refs.currentModel) {
      refs.characterHolder.remove(refs.currentModel.root);
      disposeObject3D(refs.currentModel.root);
      if (refs.currentModel.auraRing) {
        refs.characterHolder.remove(refs.currentModel.auraRing);
        disposeObject3D(refs.currentModel.auraRing);
      }
    }

    const maxAniso = refs.renderer.capabilities.getMaxAnisotropy();
    const built = buildSpartanCharacterModel(tierLevel, maxAniso, !refs.isSoftwareGl);
    refs.characterHolder.add(built.root);
    if (built.auraRing) {
      refs.characterHolder.add(built.auraRing);
    }
    refs.currentModel = built;
    refs.controls.update();
    refs.renderer.render(refs.scene, refs.camera);
    refs.renderImmediateIfIdle();
  }, [tierLevel]);

  const showTopLock = !isUnlocked && !isKratosPreview;

  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-xl border border-[#2D2A26] bg-[#161412] sm:h-[500px]">
      {/* Dedicated WebGL Canvas Container */}
      <div
        ref={mountRef}
        data-testid="spartan-3d-canvas-container"
        data-tier={tierLevel}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Bar Overlay Row (Prevents overlap on mobile between Spec Badge & Lock Badge) */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="min-w-0 max-w-[180px] rounded-lg border border-[#3B3630] bg-[#191714]/92 px-2.5 py-1.5 text-white sm:max-w-[260px] sm:px-3 sm:py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono-tabular text-[10px] font-semibold text-[#D49A45]">
              Tier {tierLevel}/{totalTiers} · {minXp} XP
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                isUnlocked
                  ? 'bg-[#1F6E43] text-white'
                  : isKratosPreview
                    ? 'bg-[#9E2A2B] text-white'
                    : 'bg-[#3A352E] text-[#D8D1C7]'
              }`}
            >
              {isUnlocked ? 'Unlocked' : isKratosPreview ? 'Showcase' : 'Locked'}
            </span>
          </div>
          <p className="font-display mt-0.5 truncate text-base font-bold leading-tight text-white sm:text-lg">
            {spartanName ? `${spartanName} · ${tierTitle}` : tierTitle}
          </p>
        </div>

        {/* Top Lock Overlay for Locked Tiers (Omitted in Kratos Preview!) */}
        {showTopLock && (
          <div
            data-testid="tier-lock-overlay"
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#5A3A2E] bg-[#191714]/94 px-2.5 py-1.5 text-white shadow-md sm:gap-2 sm:px-3 sm:py-2"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#9E2A2B]/90 text-white sm:h-7 sm:w-7">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-bold text-[#F3D5A5]">Locked</p>
              <p className="font-mono-tabular hidden text-[10px] text-[#C8C0B5] sm:block">
                +{xpNeeded} XP to unlock
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Left / Right "<" & ">" Tier Stepper Chevrons */}
      <button
        type="button"
        onClick={onPrevTier}
        disabled={tierLevel <= 1}
        aria-label="Previous Spartan tier"
        className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#3B3630] bg-[#191714]/90 text-[#EAE4DA] transition-colors hover:border-[#D49A45] hover:bg-[#26221E] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onNextTier}
        disabled={tierLevel >= totalTiers}
        aria-label="Next Spartan tier"
        className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#3B3630] bg-[#191714]/90 text-[#EAE4DA] transition-colors hover:border-[#D49A45] hover:bg-[#26221E] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Bottom-Left Auto-Spin Control inside 3D Character Box */}
      <button
        type="button"
        onClick={() => setAutoSpin((v) => !v)}
        aria-pressed={autoSpin}
        data-testid="spartan-autospin-btn"
        className={`absolute bottom-3 left-3 inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold shadow-lg transition-colors cursor-pointer ${
          autoSpin
            ? 'border-[#C64345] bg-[#9E2A2B] text-white'
            : 'border-[#3B3630] bg-[#191714]/92 text-[#EAE4DA] hover:border-[#D49A45] hover:text-white'
        }`}
      >
        <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{autoSpin ? 'Spinning' : 'Auto-Spin'}</span>
      </button>
    </div>
  );
};

