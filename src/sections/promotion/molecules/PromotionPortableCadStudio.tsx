"use client";

import {
  AlertTriangle,
  Box as BoxIcon,
  Grid2x2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Ruler,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { CadCanvas } from "@/components/ui/cad-canvas";
import { Card } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Slider } from "@/components/ui/slider";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import {
  PromotionCadHoverTooltip,
  PromotionCadInspector,
} from "@/sections/promotion/atoms/PromotionCadInspector";
import {
  type CadComponentKey,
  type CadLayoutMode,
  type CadPovKey,
  PORTABLE_CAD_POVS,
  PORTABLE_CAD_QUICK_INSPECT_KEYS,
  PORTABLE_CAD_SPECS,
} from "@/sections/promotion/atoms/PromotionCadSpecs";
import {
  createPortableCadScene,
  type PortableCadSceneHandle,
} from "@/sections/promotion/molecules/portableCadSceneBuilder";

const INITIAL_POV_POSITIONS: Readonly<Record<CadPovKey, readonly [number, number, number]>> = {
  top: [0, 26, 15],
  bottom: [0, -25, -14],
  right: [27, 7, 11],
  left: [-27, 7, 11],
};

interface CadEngineRuntime {
  readonly renderer: THREE.WebGLRenderer;
  readonly sceneHandle: PortableCadSceneHandle;
  readonly cameras: Record<CadPovKey, THREE.PerspectiveCamera>;
  readonly controls: Record<CadPovKey, OrbitControls>;
  layoutMode: CadLayoutMode;
  explodeFactor: number;
  targetExplode: number | null;
  isPlaying: boolean;
  playDirection: 1 | -1;
}

function applyExplodePositions(sceneHandle: PortableCadSceneHandle, factor: number) {
  const eased = factor < 0.5 ? 4 * factor * factor * factor : 1 - (-2 * factor + 2) ** 3 / 2;
  for (const part of sceneHandle.explodableParts) {
    part.object.position.copy(part.basePos).addScaledVector(part.explodeOffset, eased);
  }
}

function resolveQuadKey(x: number, y: number, width: number, height: number): CadPovKey {
  const isRight = x >= width / 2;
  const isBottom = y >= height / 2;
  if (!isBottom) {
    return isRight ? "bottom" : "top";
  }
  return isRight ? "left" : "right";
}

function syncOrbitControlsByMode(controls: Record<CadPovKey, OrbitControls>, mode: CadLayoutMode) {
  for (const pov of PORTABLE_CAD_POVS) {
    controls[pov.id].enabled = mode === "quad" || mode === pov.id;
  }
}

/**
 * Studio CAD 3D Interaktif untuk Aksaventra Portable Exam Engine (240×175×42 mm, 500 User).
 */
export function PromotionPortableCadStudio() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<CadEngineRuntime | null>(null);

  const [layoutMode, setLayoutMode] = useState<CadLayoutMode>("quad");
  const [explodePercent, setExplodePercent] = useState<number>(45);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isXRay, setIsXRay] = useState<boolean>(false);
  const [isAutoRotate, setIsAutoRotate] = useState<boolean>(false);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [selectedSpecKey, setSelectedSpecKey] = useState<CadComponentKey | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    readonly title: string | null;
    readonly x: number;
    readonly y: number;
  }>({ title: null, x: 0, y: 0 });
  const [webglError, setWebglError] = useState<string | null>(null);

  const handleLayoutChange = useCallback((nextMode: CadLayoutMode) => {
    setLayoutMode(nextMode);
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    engine.layoutMode = nextMode;
    syncOrbitControlsByMode(engine.controls, nextMode);
  }, []);

  const handleSliderChange = useCallback((nextPercent: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextPercent)));
    setExplodePercent(clamped);
    setIsPlaying(false);
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    engine.isPlaying = false;
    engine.targetExplode = null;
    engine.explodeFactor = clamped / 100;
    applyExplodePositions(engine.sceneHandle, engine.explodeFactor);
  }, []);

  const handleAnimateToPreset = useCallback((target: number) => {
    setIsPlaying(false);
    const engine = engineRef.current;
    if (!engine) {
      setExplodePercent(Math.round(target * 100));
      return;
    }
    engine.isPlaying = false;
    engine.targetExplode = target;
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      const engine = engineRef.current;
      if (engine) {
        engine.isPlaying = next;
        engine.targetExplode = null;
        if (next) {
          engine.playDirection = engine.explodeFactor >= 0.98 ? -1 : 1;
        }
      }
      return next;
    });
  }, []);

  const handleToggleXRay = useCallback(() => {
    setIsXRay((prev) => {
      const next = !prev;
      const engine = engineRef.current;
      if (engine) {
        for (const mat of engine.sceneHandle.acrylicMaterials) {
          mat.opacity = next ? 0.12 : 0.34;
          mat.wireframe = next;
        }
        for (const mat of engine.sceneHandle.hardwareMaterials) {
          mat.wireframe = next;
          mat.transparent = next;
          mat.opacity = next ? 0.45 : 1.0;
        }
      }
      return next;
    });
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setIsAutoRotate((prev) => {
      const next = !prev;
      const engine = engineRef.current;
      if (engine) {
        for (const pov of PORTABLE_CAD_POVS) {
          engine.controls[pov.id].autoRotate = next;
          engine.controls[pov.id].autoRotateSpeed = 2.0;
        }
      }
      return next;
    });
  }, []);

  const handleToggleDimensions = useCallback(() => {
    setShowDimensions((prev) => {
      const next = !prev;
      const engine = engineRef.current;
      if (engine) {
        engine.sceneHandle.dimensionGroup.visible = next;
      }
      return next;
    });
  }, []);

  const handleResetCameras = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    for (const pov of PORTABLE_CAD_POVS) {
      const [x, y, z] = INITIAL_POV_POSITIONS[pov.id];
      engine.cameras[pov.id].position.set(x, y, z);
      engine.controls[pov.id].target.set(0, 0, 0);
      engine.controls[pov.id].update();
    }
  }, []);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(
        "Browser atau perangkat ini menonaktifkan WebGL, sehingga pratinjau 3D interaktif tidak dapat dirender.",
      );
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wrapper.clientWidth || 640, wrapper.clientHeight || 480, false);
    renderer.setScissorTest(true);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const sceneHandle = createPortableCadScene();
    applyExplodePositions(sceneHandle, 0.45);

    const cameras = {} as Record<CadPovKey, THREE.PerspectiveCamera>;
    const controls = {} as Record<CadPovKey, OrbitControls>;

    for (const pov of PORTABLE_CAD_POVS) {
      const cam = new THREE.PerspectiveCamera(38, 1, 0.5, 200);
      const [x, y, z] = INITIAL_POV_POSITIONS[pov.id];
      cam.position.set(x, y, z);
      cam.lookAt(0, 0, 0);
      cameras[pov.id] = cam;

      const ctrl = new OrbitControls(cam, canvas);
      ctrl.enableDamping = true;
      ctrl.dampingFactor = 0.07;
      ctrl.minDistance = 10;
      ctrl.maxDistance = 65;
      ctrl.target.set(0, 0, 0);
      controls[pov.id] = ctrl;
    }

    const runtime: CadEngineRuntime = {
      renderer,
      sceneHandle,
      cameras,
      controls,
      layoutMode: "quad",
      explodeFactor: 0.45,
      targetExplode: null,
      isPlaying: false,
      playDirection: 1,
    };
    engineRef.current = runtime;

    const resizeObserver = new ResizeObserver(() => {
      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      if (width > 0 && height > 0) {
        renderer.setSize(width, height, false);
      }
    });
    resizeObserver.observe(wrapper);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let hoveredSpecKey: CadComponentKey | null = null;

    const resolveCameraAndNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const w = rect.width || 1;
      const h = rect.height || 1;

      if (runtime.layoutMode !== "quad") {
        ndc.x = (x / w) * 2 - 1;
        ndc.y = -(y / h) * 2 + 1;
        return cameras[runtime.layoutMode];
      }

      const halfW = w / 2;
      const halfH = h / 2;
      const povKey = resolveQuadKey(x, y, w, h);
      const localX = povKey === "bottom" || povKey === "left" ? x - halfW : x;
      const localY = povKey === "right" || povKey === "left" ? y - halfH : y;
      ndc.x = (localX / halfW) * 2 - 1;
      ndc.y = -(localY / halfH) * 2 + 1;
      return cameras[povKey];
    };

    const onPointerDown = (event: PointerEvent) => {
      downPos = { x: event.clientX, y: event.clientY };
      if (runtime.layoutMode === "quad") {
        const rect = canvas.getBoundingClientRect();
        const activeKey = resolveQuadKey(
          event.clientX - rect.left,
          event.clientY - rect.top,
          rect.width || 1,
          rect.height || 1,
        );
        for (const pov of PORTABLE_CAD_POVS) {
          controls[pov.id].enabled = pov.id === activeKey;
        }
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const activeCam = resolveCameraAndNdc(event.clientX, event.clientY);
      raycaster.setFromCamera(ndc, activeCam);
      const intersects = raycaster.intersectObjects(
        sceneHandle.interactiveMeshes as THREE.Mesh[],
        false,
      );

      if (intersects.length > 0) {
        const rawKey = intersects[0]?.object.userData.specKey as CadComponentKey | undefined;
        const spec = rawKey ? PORTABLE_CAD_SPECS[rawKey] : undefined;
        if (rawKey && spec) {
          hoveredSpecKey = rawKey;
          canvas.style.cursor = "pointer";
          setHoverInfo({ title: spec.title, x: event.clientX, y: event.clientY });
          return;
        }
      }

      if (hoveredSpecKey !== null) {
        hoveredSpecKey = null;
        canvas.style.cursor = "grab";
        setHoverInfo({ title: null, x: 0, y: 0 });
      }
    };

    const onPointerLeave = () => {
      hoveredSpecKey = null;
      setHoverInfo({ title: null, x: 0, y: 0 });
    };

    const onPointerUp = (event: PointerEvent) => {
      const dist = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y);
      if (dist < 5 && hoveredSpecKey) {
        setSelectedSpecKey(hoveredSpecKey);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerup", onPointerUp);

    const timer = new THREE.Timer();
    let rafId = 0;

    const renderViewport = (
      cam: THREE.PerspectiveCamera,
      left: number,
      bottom: number,
      width: number,
      height: number,
    ) => {
      if (width <= 0 || height <= 0) {
        return;
      }
      renderer.setViewport(left, bottom, width, height);
      renderer.setScissor(left, bottom, width, height);
      cam.aspect = width / height;
      cam.updateProjectionMatrix();
      renderer.render(sceneHandle.scene, cam);
    };

    const animate = (timestamp?: number) => {
      rafId = requestAnimationFrame(animate);
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.1);

      if (runtime.isPlaying) {
        runtime.explodeFactor += runtime.playDirection * dt * 0.42;
        if (runtime.explodeFactor >= 1.0) {
          runtime.explodeFactor = 1.0;
          runtime.playDirection = -1;
        } else if (runtime.explodeFactor <= 0.0) {
          runtime.explodeFactor = 0.0;
          runtime.playDirection = 1;
        }
        applyExplodePositions(sceneHandle, runtime.explodeFactor);
        setExplodePercent(Math.round(runtime.explodeFactor * 100));
      } else if (runtime.targetExplode !== null) {
        const diff = runtime.targetExplode - runtime.explodeFactor;
        if (Math.abs(diff) < 0.005) {
          runtime.explodeFactor = runtime.targetExplode;
          runtime.targetExplode = null;
        } else {
          runtime.explodeFactor += diff * Math.min(1, dt * 7);
        }
        applyExplodePositions(sceneHandle, runtime.explodeFactor);
        setExplodePercent(Math.round(runtime.explodeFactor * 100));
      }

      for (const pov of PORTABLE_CAD_POVS) {
        controls[pov.id].update();
      }

      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      if (width <= 0 || height <= 0) {
        return;
      }

      if (runtime.layoutMode === "quad") {
        const halfW = Math.floor(width / 2);
        const halfH = Math.floor(height / 2);
        renderViewport(cameras.top, 0, halfH, halfW, height - halfH);
        renderViewport(cameras.bottom, halfW, halfH, width - halfW, height - halfH);
        renderViewport(cameras.right, 0, 0, halfW, halfH);
        renderViewport(cameras.left, halfW, 0, width - halfW, halfH);
      } else {
        renderViewport(cameras[runtime.layoutMode], 0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      timer.dispose();
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerup", onPointerUp);
      for (const pov of PORTABLE_CAD_POVS) {
        controls[pov.id].dispose();
      }
      sceneHandle.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  const activeSinglePov = PORTABLE_CAD_POVS.find((pov) => pov.id === layoutMode);
  const selectedSpec = selectedSpecKey ? PORTABLE_CAD_SPECS[selectedSpecKey] : null;

  return (
    <Card
      id="portable-cad"
      data-testid="portable-cad-studio"
      className={cn(
        "overflow-hidden border-slate-800 bg-slate-950 text-slate-200 shadow-xl",
        isFullscreen
          ? "fixed inset-0 z-50 flex h-screen w-screen flex-col rounded-none border-0"
          : "flex flex-col rounded-2xl",
      )}
    >
      {/* Top Engineering Bar */}
      <Flex
        align="center"
        justify="between"
        wrap="wrap"
        gap="sm"
        className="border-b border-slate-800 bg-slate-900/95 px-4 py-3 sm:px-5"
      >
        <Flex align="center" gap="sm" className="min-w-0">
          <Flex
            align="center"
            justify="center"
            className="size-9 shrink-0 rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-400"
          >
            <BoxIcon className="size-5" aria-hidden="true" />
          </Flex>
          <Box className="min-w-0">
            <Flex align="center" gap="xs" wrap="wrap">
              <Typography variant="h4" className="text-sm font-bold text-white sm:text-base">
                3D CAD Studio • Portable CBT Core (500 User)
              </Typography>
              <Badge
                variant="secondary"
                className="border border-sky-500/30 bg-sky-500/15 font-mono text-[10px] text-sky-300"
              >
                AKRILIK 3.0mm
              </Badge>
            </Flex>
            <Typography variant="caption" className="font-mono text-slate-400">
              Dimensi: 240 × 175 × 42 mm • MikroTik hEX S + Ruijie RG-ES206GC-P + USB MiFi
            </Typography>
          </Box>
        </Flex>

        <Flex align="center" gap="xs" wrap="wrap">
          <Flex
            align="center"
            gap="xs"
            className="rounded-lg border border-slate-800 bg-slate-950 p-1"
          >
            <Button
              type="button"
              size="sm"
              variant={layoutMode === "quad" ? "default" : "ghost"}
              onClick={() => handleLayoutChange("quad")}
              data-testid="cad-view-quad"
              className={cn(
                "h-7 px-2.5 text-xs",
                layoutMode === "quad"
                  ? "bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              4 POV Quad
            </Button>
            {PORTABLE_CAD_POVS.map((pov) => {
              const active = layoutMode === pov.id;
              return (
                <Button
                  key={pov.id}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "ghost"}
                  onClick={() => handleLayoutChange(pov.id)}
                  data-testid={`cad-view-${pov.id}`}
                  className={cn(
                    "h-7 px-2 text-xs",
                    active
                      ? "bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white",
                  )}
                >
                  {pov.navLabel}
                </Button>
              );
            })}
          </Flex>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleToggleXRay}
            data-testid="cad-toggle-xray"
            className={cn(
              "h-8 border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700",
              isXRay && "border-cyan-400 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30",
            )}
          >
            <Grid2x2 className="size-3.5 text-cyan-400" aria-hidden="true" />
            X-Ray
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleToggleAutoRotate}
            data-testid="cad-toggle-rotate"
            className={cn(
              "h-8 border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700",
              isAutoRotate &&
                "border-emerald-400 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30",
            )}
          >
            <RefreshCw className="size-3.5 text-emerald-400" aria-hidden="true" />
            Auto 360°
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleToggleDimensions}
            data-testid="cad-toggle-dims"
            className={cn(
              "h-8 border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700",
              showDimensions && "border-sky-400/60 bg-sky-500/20 text-sky-300 hover:bg-sky-500/30",
            )}
          >
            <Ruler className="size-3.5" aria-hidden="true" />
            Dimensi
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleResetCameras}
            className="h-8 border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-300 hover:bg-slate-700"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={isFullscreen ? "Keluar dari layar penuh" : "Perbesar CAD Studio"}
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="h-8 border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            {isFullscreen ? (
              <Minimize2 className="size-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="size-3.5" aria-hidden="true" />
            )}
          </Button>
        </Flex>
      </Flex>

      {/* Main WebGL Viewport */}
      <Box
        ref={wrapperRef}
        className={cn(
          "relative w-full overflow-hidden bg-slate-950",
          isFullscreen ? "flex-1" : "h-[460px] sm:h-[560px] lg:h-[620px]",
        )}
      >
        {webglError ? (
          <Flex align="center" justify="center" className="h-full p-6">
            <Alert variant="warning" className="max-w-md border-amber-500/40 bg-slate-900">
              <AlertTriangle className="size-4 text-amber-400" aria-hidden="true" />
              <AlertTitle className="text-white">Mode WebGL 3D Tidak Tersedia</AlertTitle>
              <AlertDescription className="text-slate-300">
                {webglError} Anda tetap dapat meninjau spesifikasi komponen enclosure di panel
                tombol di bawah.
              </AlertDescription>
            </Alert>
          </Flex>
        ) : (
          <CadCanvas
            ref={canvasRef}
            aria-label="Viewport 3D CAD Enclosure Portable Exam Engine 240x175x42mm"
          />
        )}

        {/* Quad View Split-Screen Overlay */}
        {!webglError && layoutMode === "quad" ? (
          <Box className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2">
            {PORTABLE_CAD_POVS.map((pov, index) => (
              <Flex
                key={pov.id}
                direction="col"
                justify="between"
                className={cn(
                  "border-slate-800/80 p-2.5 sm:p-3",
                  index % 2 === 0 && "border-r",
                  index < 2 && "border-b",
                )}
              >
                <Flex align="center" justify="between" gap="xs">
                  <Flex
                    align="center"
                    gap="xs"
                    className="pointer-events-auto rounded-md border border-slate-700/90 bg-slate-900/85 px-2.5 py-1 shadow backdrop-blur-md"
                  >
                    <Box as="span" className={cn("size-2 rounded-full", pov.dotColorClass)} />
                    <Typography
                      as="span"
                      variant="caption"
                      className="font-mono text-[10px] font-semibold tracking-wider text-white sm:text-xs"
                    >
                      {pov.badgeTitle}
                    </Typography>
                  </Flex>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleLayoutChange(pov.id)}
                    className="pointer-events-auto h-6 border-slate-700 bg-slate-900/80 px-2 font-mono text-[10px] text-slate-300 hover:bg-sky-500 hover:text-slate-950"
                  >
                    Fokus
                  </Button>
                </Flex>

                <Typography
                  variant="caption"
                  className="hidden self-start rounded bg-slate-950/70 px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:block"
                >
                  {pov.subtitle}
                </Typography>
              </Flex>
            ))}
          </Box>
        ) : null}

        {/* Single POV Badge Overlay */}
        {!webglError && activeSinglePov ? (
          <Flex
            align="center"
            justify="between"
            gap="sm"
            className="pointer-events-none absolute top-3 right-3 left-3"
          >
            <Flex
              align="center"
              gap="sm"
              className="pointer-events-auto rounded-lg border border-sky-400/40 bg-slate-900/90 px-3 py-1.5 shadow-lg backdrop-blur-md"
            >
              <Box
                as="span"
                className={cn("size-2.5 rounded-full", activeSinglePov.dotColorClass)}
              />
              <Typography
                as="span"
                variant="caption"
                className="font-mono text-xs font-bold text-white sm:text-sm"
              >
                {activeSinglePov.badgeTitle}
              </Typography>
              <Typography
                as="span"
                variant="caption"
                className="hidden text-xs text-slate-400 sm:inline"
              >
                | Seret untuk rotasi bebas, Scroll untuk zoom
              </Typography>
            </Flex>
            <Button
              type="button"
              size="sm"
              onClick={() => handleLayoutChange("quad")}
              className="pointer-events-auto h-8 bg-sky-500 px-3 text-xs font-semibold text-slate-950 shadow-lg hover:bg-sky-400"
            >
              Kembali ke 4 POV Quad
            </Button>
          </Flex>
        ) : null}

        <PromotionCadInspector spec={selectedSpec} onClose={() => setSelectedSpecKey(null)} />
        <PromotionCadHoverTooltip title={hoverInfo.title} x={hoverInfo.x} y={hoverInfo.y} />
      </Box>

      {/* Bottom Exploded View & Component Quick Inspector */}
      <Flex
        direction="col"
        gap="sm"
        className="border-t border-slate-800 bg-slate-900/95 px-4 py-3 sm:px-5"
      >
        <Flex direction="responsive" align="center" justify="between" gap="md">
          <Flex align="center" gap="xs" wrap="wrap">
            <Button
              type="button"
              size="sm"
              onClick={handleTogglePlay}
              data-testid="cad-play-explode"
              className="bg-sky-500 font-semibold text-slate-950 hover:bg-sky-400"
            >
              {isPlaying ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
              {isPlaying ? "Pause" : "Auto Explode"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleAnimateToPreset(0)}
              className="border-slate-700 bg-slate-800 font-mono text-xs text-slate-200 hover:bg-slate-700"
            >
              0% Rakit
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleAnimateToPreset(0.55)}
              className="border-slate-700 bg-slate-800 font-mono text-xs text-slate-200 hover:bg-slate-700"
            >
              55% Semi
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleAnimateToPreset(1)}
              className="border-slate-700 bg-slate-800 font-mono text-xs text-slate-200 hover:bg-slate-700"
            >
              100% Explode
            </Button>
          </Flex>

          <Flex align="center" gap="sm" className="w-full min-w-0 flex-1">
            <Typography
              as="span"
              variant="caption"
              className="shrink-0 font-mono text-xs font-medium text-slate-400"
            >
              EXPLODED VIEW:
            </Typography>
            <Slider
              aria-label="Persentase Exploded View 3D CAD"
              min={0}
              max={100}
              value={explodePercent}
              onValueChange={handleSliderChange}
            />
            <Typography
              as="span"
              variant="caption"
              className="w-12 shrink-0 text-right font-mono text-xs font-bold text-sky-400 sm:text-sm"
            >
              {explodePercent}%
            </Typography>
          </Flex>
        </Flex>

        <Flex align="center" gap="xs" wrap="wrap" className="border-t border-slate-800/80 pt-2">
          <Typography
            as="span"
            variant="caption"
            className="mr-1 font-mono text-[11px] text-slate-400"
          >
            Inspeksi Cepat Komponen:
          </Typography>
          {PORTABLE_CAD_QUICK_INSPECT_KEYS.map((key) => {
            const spec = PORTABLE_CAD_SPECS[key];
            const isSelected = selectedSpecKey === key;
            return (
              <Button
                key={key}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setSelectedSpecKey(isSelected ? null : key)}
                className={cn(
                  "h-7 border-slate-800 bg-slate-950 px-2.5 font-mono text-[11px] text-slate-300 hover:border-sky-500/60 hover:text-white",
                  isSelected && "border-sky-400 bg-sky-500/20 text-sky-300",
                )}
              >
                {spec.shortLabel}
              </Button>
            );
          })}
        </Flex>
      </Flex>
    </Card>
  );
}
