import * as THREE from "three";
import {
  type CadComponentKey,
  PORTABLE_CAD_DIMENSIONS,
} from "@/sections/promotion/atoms/PromotionCadSpecs";

export interface ExplodablePartEntry {
  readonly object: THREE.Object3D;
  readonly basePos: THREE.Vector3;
  readonly explodeOffset: THREE.Vector3;
}

export interface PortableCadSceneHandle {
  readonly scene: THREE.Scene;
  readonly explodableParts: readonly ExplodablePartEntry[];
  readonly interactiveMeshes: readonly THREE.Mesh[];
  readonly acrylicMaterials: readonly THREE.MeshPhysicalMaterial[];
  readonly hardwareMaterials: readonly THREE.MeshStandardMaterial[];
  readonly dimensionGroup: THREE.Group;
  readonly dispose: () => void;
}

interface AcrylicSlot {
  readonly type: "circle" | "rect";
  readonly x: number;
  readonly y: number;
  readonly r?: number;
  readonly w?: number;
  readonly h?: number;
}

interface SceneRegistry {
  readonly explodableParts: ExplodablePartEntry[];
  readonly interactiveMeshes: THREE.Mesh[];
  readonly acrylicMaterials: THREE.MeshPhysicalMaterial[];
  readonly hardwareMaterials: THREE.MeshStandardMaterial[];
  readonly createdTextures: THREE.Texture[];
}

const {
  widthUnits: ENC_W,
  depthUnits: ENC_D,
  heightUnits: ENC_H,
  wallUnits: WALL_T,
  innerHeightUnits: INNER_H,
} = PORTABLE_CAD_DIMENSIONS;

function registerExplodable(
  registry: SceneRegistry,
  object: THREE.Object3D,
  basePos: THREE.Vector3,
  explodeOffset: THREE.Vector3,
) {
  registry.explodableParts.push({
    object,
    basePos: basePos.clone(),
    explodeOffset: explodeOffset.clone(),
  });
}

function registerInteractive(registry: SceneRegistry, mesh: THREE.Mesh, specKey: CadComponentKey) {
  mesh.userData.specKey = specKey;
  registry.interactiveMeshes.push(mesh);
}

function createLabelTexture(
  registry: SceneRegistry,
  text: string,
  widthPx: number,
  heightPx: number,
  color = "#38bdf8",
  bgColor = "rgba(0,0,0,0)",
  fontSize = 26,
): THREE.CanvasTexture {
  const cvs = document.createElement("canvas");
  cvs.width = widthPx;
  cvs.height = heightPx;
  const ctx = cvs.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, widthPx / 2, heightPx / 2);
  }
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  registry.createdTextures.push(tex);
  return tex;
}

function createAcrylicSheet(
  registry: SceneRegistry,
  width: number,
  height: number,
  depth: number,
  slots: readonly AcrylicSlot[] = [],
  edgeColor = 0x38bdf8,
): THREE.Mesh {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = 0.25;

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  for (const slot of slots) {
    const hole = new THREE.Path();
    if (slot.type === "circle" && slot.r !== undefined) {
      hole.absarc(slot.x, slot.y, slot.r, 0, Math.PI * 2, true);
    } else if (slot.type === "rect" && slot.w !== undefined && slot.h !== undefined) {
      const sw = slot.w / 2;
      const sh = slot.h / 2;
      hole.moveTo(slot.x - sw, slot.y - sh);
      hole.lineTo(slot.x + sw, slot.y - sh);
      hole.lineTo(slot.x + sw, slot.y + sh);
      hole.lineTo(slot.x - sw, slot.y + sh);
      hole.closePath();
    }
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geom.center();

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  registry.acrylicMaterials.push(mat);

  const mesh = new THREE.Mesh(geom, mat);
  const edges = new THREE.EdgesGeometry(geom, 20);
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.65,
  });
  mesh.add(new THREE.LineSegments(edges, lineMat));
  return mesh;
}

function addStudioEnvironment(scene: THREE.Scene) {
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.9);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.15);
  dirLight1.position.set(22, 32, 24);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.55);
  dirLight2.position.set(-24, -18, -20);
  scene.add(dirLight2);

  const rimLight = new THREE.DirectionalLight(0xf8fafc, 0.45);
  rimLight.position.set(0, 15, -28);
  scene.add(rimLight);

  const gridHelper = new THREE.GridHelper(60, 30, 0x1e3a5f, 0x111c30);
  gridHelper.position.y = -6.5;
  scene.add(gridHelper);
}

function buildRj45PortBank(
  group: THREE.Group,
  registry: SceneRegistry,
  specKey: CadComponentKey,
  count: number,
  startX: number,
  stepX: number,
  frameWidth: number,
  zFace: number,
  ledColor: number,
) {
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.25,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.9 });
  const ledMat = new THREE.MeshBasicMaterial({ color: ledColor });

  for (let i = 0; i < count; i++) {
    const px = startX + i * stepX;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(frameWidth, 0.92, 0.22), metalMat);
    frame.position.set(px, -0.35, zFace);

    const hole = new THREE.Mesh(new THREE.BoxGeometry(frameWidth - 0.26, 0.65, 0.25), darkMat);
    hole.position.set(px, -0.35, zFace + 0.01);

    const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.26), ledMat);
    led.position.set(px - 0.25, 0.22, zFace + 0.01);

    registerInteractive(registry, frame, specKey);
    group.add(frame, hole, led);
  }
}

function buildMikroTikHexS(registry: SceneRegistry): THREE.Group {
  const group = new THREE.Group();
  const w = 10.2;
  const h = 2.8;
  const d = 8.9;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x263244,
    metalness: 0.45,
    roughness: 0.4,
  });
  registry.hardwareMaterials.push(bodyMat);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
  registerInteractive(registry, body, "mikrotik");
  group.add(body);

  const topTex = createLabelTexture(
    registry,
    "MikroTik  hEX S (E60iUGS)",
    512,
    128,
    "#e2e8f0",
    "#1e293b",
    34,
  );
  const topLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.85, 2.2),
    new THREE.MeshBasicMaterial({ map: topTex }),
  );
  topLabel.rotation.x = -Math.PI / 2;
  topLabel.position.set(0, h / 2 + 0.01, -1.2);
  group.add(topLabel);

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.3, h - 0.3, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }),
  );
  face.position.set(0, 0, d / 2 + 0.02);
  registerInteractive(registry, face, "mikrotik");
  group.add(face);

  const dcRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.2 }),
  );
  dcRing.rotation.x = Math.PI / 2;
  dcRing.position.set(-4.1, -0.35, d / 2 + 0.08);
  group.add(dcRing);

  buildRj45PortBank(group, registry, "mikrotik", 5, -2.7, 1.32, 1.12, d / 2 + 0.08, 0x22c55e);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.85,
    roughness: 0.25,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.9 });

  const sfpCage = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.24), metalMat);
  sfpCage.position.set(4.05, -0.35, d / 2 + 0.08);
  const sfpHole = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.68, 0.26), darkMat);
  sfpHole.position.set(4.05, -0.35, d / 2 + 0.09);
  group.add(sfpCage, sfpHole);

  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.55, 1.2), metalMat);
  usbPort.position.set(-w / 2 - 0.05, -0.2, 2.8);
  const usbTongue = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.15, 0.95),
    new THREE.MeshBasicMaterial({ color: 0x0284c7 }),
  );
  usbTongue.position.set(-w / 2 - 0.06, -0.2, 2.8);
  group.add(usbPort, usbTongue);

  return group;
}

function buildRuijieSwitch(registry: SceneRegistry): THREE.Group {
  const group = new THREE.Group();
  const w = 10.6;
  const h = 2.6;
  const d = 7.8;

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    metalness: 0.6,
    roughness: 0.35,
  });
  registry.hardwareMaterials.push(chassisMat);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chassisMat);
  registerInteractive(registry, body, "ruijie");
  group.add(body);

  const topTex = createLabelTexture(
    registry,
    "Ruijie Reyee RG-ES206GC-P (54W PoE+)",
    512,
    128,
    "#38bdf8",
    "#0f172a",
    25,
  );
  const topLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.88, 2.0),
    new THREE.MeshBasicMaterial({ map: topTex }),
  );
  topLabel.rotation.x = -Math.PI / 2;
  topLabel.position.set(0, h / 2 + 0.01, -1.0);
  group.add(topLabel);

  const ventMat = new THREE.MeshBasicMaterial({ color: 0x050810 });
  for (let i = -3; i <= 3; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 0.22), ventMat);
    slot.position.set(w / 2 + 0.02, 0, i * 0.75);
    group.add(slot);
  }

  buildRj45PortBank(group, registry, "ruijie", 4, -4.1, 1.25, 1.1, d / 2 + 0.08, 0xf59e0b);
  buildRj45PortBank(group, registry, "ruijie", 2, 1.45, 1.25, 1.1, d / 2 + 0.08, 0x10b981);

  const dcJack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 }),
  );
  dcJack.rotation.x = Math.PI / 2;
  dcJack.position.set(4.2, -0.35, d / 2 + 0.08);
  group.add(dcJack);

  return group;
}

function buildUsbModem(registry: SceneRegistry): THREE.Group {
  const group = new THREE.Group();

  const plug = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.45, 1.05),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }),
  );
  plug.position.set(0.6, 0, 0);
  registerInteractive(registry, plug, "usb_mifi");
  group.add(plug);

  const modemBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.85, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.3 }),
  );
  modemBody.position.set(-1.5, 0, 0);
  registerInteractive(registry, modemBody, "usb_mifi");
  group.add(modemBody);

  const lteLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.12, 0.25),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  lteLed.position.set(-1.5, 0.44, 0);
  group.add(lteLed);

  return group;
}

function buildFlatUtpJumper(registry: SceneRegistry): THREE.Group {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.88, -0.35, -0.4),
    new THREE.Vector3(-6.88, -0.35, 0.95),
    new THREE.Vector3(0.2, -0.35, 1.25),
    new THREE.Vector3(7.25, -0.35, 0.95),
    new THREE.Vector3(7.25, -0.35, -0.4),
  ]);

  const flatShape = new THREE.Shape();
  const fw = 0.28;
  const fh = 0.08;
  flatShape.moveTo(-fw, -fh);
  flatShape.lineTo(fw, -fh);
  flatShape.lineTo(fw, fh);
  flatShape.lineTo(-fw, fh);
  flatShape.closePath();

  const cableGeom = new THREE.ExtrudeGeometry(flatShape, {
    steps: 40,
    bevelEnabled: false,
    extrudePath: curve,
  });
  const cableMesh = new THREE.Mesh(
    cableGeom,
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45, metalness: 0.1 }),
  );
  registerInteractive(registry, cableMesh, "jumper_cable");
  group.add(cableMesh);

  const bootMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
  });
  for (const bx of [-6.88, 7.25]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 1.1), bootMat);
    boot.position.set(bx, -0.35, -0.2);
    registerInteractive(registry, boot, "jumper_cable");
    group.add(boot);
  }

  return group;
}

function buildAcrylicEnclosure(scene: THREE.Scene, registry: SceneRegistry) {
  const cornerCoords: readonly [number, number][] = [
    [-ENC_W / 2 + 0.8, -ENC_D / 2 + 0.8],
    [ENC_W / 2 - 0.8, -ENC_D / 2 + 0.8],
    [-ENC_W / 2 + 0.8, ENC_D / 2 - 0.8],
    [ENC_W / 2 - 0.8, ENC_D / 2 - 0.8],
  ];
  const baseY = -ENC_H / 2 + WALL_T / 2;

  // 1. Base plate + rubber feet + corner blocks
  const baseGroup = new THREE.Group();
  const baseSlots: AcrylicSlot[] = [];
  for (let i = -5; i <= 5; i++) {
    baseSlots.push({ type: "rect", x: i * 1.4, y: 0, w: 0.3, h: 6.5 });
  }
  for (const [cx, cz] of cornerCoords) {
    baseSlots.push({ type: "circle", x: cx, y: cz, r: 0.18 });
  }
  const baseMesh = createAcrylicSheet(registry, ENC_W, ENC_D, WALL_T, baseSlots);
  baseMesh.rotation.x = Math.PI / 2;
  registerInteractive(registry, baseMesh, "base_plate");
  baseGroup.add(baseMesh);

  const footMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const footGeom = new THREE.CylinderGeometry(0.6, 0.65, 0.3, 20);
  const footCoords: readonly [number, number][] = [
    [-ENC_W / 2 + 1.4, -ENC_D / 2 + 1.4],
    [ENC_W / 2 - 1.4, -ENC_D / 2 + 1.4],
    [-ENC_W / 2 + 1.4, ENC_D / 2 - 1.4],
    [ENC_W / 2 - 1.4, ENC_D / 2 - 1.4],
  ];
  for (const [fx, fz] of footCoords) {
    const foot = new THREE.Mesh(footGeom, footMat);
    foot.position.set(fx, -WALL_T / 2 - 0.15, fz);
    registerInteractive(registry, foot, "fasteners");
    baseGroup.add(foot);
  }

  const blockGeom = new THREE.BoxGeometry(1.2, INNER_H - 0.1, 1.2);
  const blockMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.45,
    roughness: 0.15,
  });
  registry.acrylicMaterials.push(blockMat);
  for (const [cx, cz] of cornerCoords) {
    const block = new THREE.Mesh(blockGeom, blockMat);
    block.position.set(cx, WALL_T / 2 + (INNER_H - 0.1) / 2, cz);
    block.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(blockGeom),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 }),
      ),
    );
    registerInteractive(registry, block, "fasteners");
    baseGroup.add(block);
  }

  baseGroup.position.set(0, baseY, 0);
  scene.add(baseGroup);
  registerExplodable(
    registry,
    baseGroup,
    new THREE.Vector3(0, baseY, 0),
    new THREE.Vector3(0, -3.2, 0),
  );

  // 2. Top cover + engraved plate
  const topGroup = new THREE.Group();
  const topSlots: AcrylicSlot[] = [];
  for (let i = 0; i < 8; i++) {
    topSlots.push({ type: "rect", x: -8.5 + i * 0.95, y: 0, w: 0.3, h: 8.5 });
  }
  for (let i = 0; i < 9; i++) {
    topSlots.push({ type: "rect", x: 1.5 + i * 0.95, y: 0, w: 0.3, h: 8.5 });
  }
  for (const [cx, cz] of cornerCoords) {
    topSlots.push({ type: "circle", x: cx, y: cz, r: 0.18 });
  }
  const topMesh = createAcrylicSheet(registry, ENC_W, ENC_D, WALL_T, topSlots);
  topMesh.rotation.x = Math.PI / 2;
  registerInteractive(registry, topMesh, "top_cover");
  topGroup.add(topMesh);

  const titleTex = createLabelTexture(
    registry,
    "CBT PORTABLE CORE • 240×175×42mm",
    512,
    64,
    "#38bdf8",
    "rgba(0,0,0,0)",
    22,
  );
  const titlePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11.0, 1.3),
    new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, depthWrite: false }),
  );
  titlePlane.rotation.x = -Math.PI / 2;
  titlePlane.position.set(0, WALL_T / 2 + 0.02, 6.8);
  topGroup.add(titlePlane);

  const topY = ENC_H / 2 - WALL_T / 2;
  topGroup.position.set(0, topY, 0);
  scene.add(topGroup);
  registerExplodable(
    registry,
    topGroup,
    new THREE.Vector3(0, topY, 0),
    new THREE.Vector3(0, 5.2, 0),
  );

  // 3. Thumb screws & brass standoffs M3
  const screwsGroup = new THREE.Group();
  const screwMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.85,
    roughness: 0.25,
  });
  registry.hardwareMaterials.push(screwMat);

  for (const [cx, cz] of cornerCoords) {
    const sGroup = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.32, 16), screwMat);
    head.position.y = 0.25;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.85, 12), screwMat);
    shaft.position.y = -0.25;
    sGroup.add(head, shaft);
    sGroup.position.set(cx, ENC_H / 2 + 0.1, cz);
    registerInteractive(registry, head, "fasteners");
    registerInteractive(registry, shaft, "fasteners");
    screwsGroup.add(sGroup);
  }
  scene.add(screwsGroup);
  registerExplodable(
    registry,
    screwsGroup,
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 7.6, 0),
  );

  const standoffsGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.28,
  });
  registry.hardwareMaterials.push(brassMat);
  const standoffCoords: readonly [number, number][] = [
    [-9.8, -3.6],
    [-1.2, -3.6],
    [-9.8, 3.6],
    [-1.2, 3.6],
    [1.2, -3.1],
    [10.4, -3.1],
    [1.2, 3.1],
    [10.4, 3.1],
  ];
  for (const [sx, sz] of standoffCoords) {
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 6), brassMat);
    hex.position.set(sx, baseY + WALL_T / 2 + 0.25, sz);
    registerInteractive(registry, hex, "fasteners");
    standoffsGroup.add(hex);
  }
  scene.add(standoffsGroup);
  registerExplodable(
    registry,
    standoffsGroup,
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -1.2, 0),
  );

  // 4. Front I/O panel (+Z)
  const frontW = ENC_W - WALL_T * 2;
  const frontGroup = new THREE.Group();
  const frontSlots: AcrylicSlot[] = [
    { type: "rect", x: -8.6, y: -0.15, w: 1.6, h: 1.4 },
    { type: "rect", x: -6.2, y: -0.15, w: 1.6, h: 1.4 },
    { type: "circle", x: -3.2, y: -0.15, r: 0.5 },
    { type: "rect", x: 3.6, y: -0.15, w: 6.8, h: 1.4 },
    { type: "circle", x: 9.2, y: -0.15, r: 0.6 },
  ];
  const frontMesh = createAcrylicSheet(registry, frontW, INNER_H, WALL_T, frontSlots);
  registerInteractive(registry, frontMesh, "front_panel");
  frontGroup.add(frontMesh);

  const frontLabels = [
    { text: "SERVER CBT", x: -8.6, w: 2.6 },
    { text: "PROKTOR", x: -6.2, w: 2.2 },
    { text: "DC 24V", x: -3.2, w: 1.8 },
    { text: "PoE+ ACCESS POINT (1 - 4)", x: 3.6, w: 6.8 },
    { text: "DC 54V", x: 9.2, w: 1.8 },
  ];
  for (const lbl of frontLabels) {
    const tex = createLabelTexture(registry, lbl.text, 256, 48, "#38bdf8", "rgba(0,0,0,0)", 24);
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(lbl.w, 0.55),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    plane.position.set(lbl.x, 1.05, WALL_T / 2 + 0.02);
    frontGroup.add(plane);
  }
  const frontZ = ENC_D / 2 - WALL_T / 2;
  frontGroup.position.set(0, 0, frontZ);
  scene.add(frontGroup);
  registerExplodable(
    registry,
    frontGroup,
    new THREE.Vector3(0, 0, frontZ),
    new THREE.Vector3(0, 0, 5.0),
  );

  // 5. Rear panel (-Z)
  const rearGroup = new THREE.Group();
  const rearSlots: AcrylicSlot[] = [];
  for (let i = -8; i <= 8; i++) {
    if (i !== 0) {
      rearSlots.push({ type: "rect", x: i * 1.15, y: 0, w: 0.3, h: 2.3 });
    }
  }
  const rearMesh = createAcrylicSheet(registry, frontW, INNER_H, WALL_T, rearSlots);
  registerInteractive(registry, rearMesh, "rear_panel");
  rearGroup.add(rearMesh);

  const rearZ = -ENC_D / 2 + WALL_T / 2;
  rearGroup.position.set(0, 0, rearZ);
  scene.add(rearGroup);
  registerExplodable(
    registry,
    rearGroup,
    new THREE.Vector3(0, 0, rearZ),
    new THREE.Vector3(0, 0, -5.0),
  );

  // 6. Left panel (-X) + USB MiFi access slot
  const leftGroup = new THREE.Group();
  const leftSlots: AcrylicSlot[] = [{ type: "rect", x: 3.4, y: -0.1, w: 3.5, h: 1.5 }];
  for (let i = 0; i < 8; i++) {
    leftSlots.push({ type: "rect", x: -6.8 + i * 1.05, y: 0, w: 0.3, h: 2.3 });
  }
  const leftMesh = createAcrylicSheet(registry, ENC_D, INNER_H, WALL_T, leftSlots);
  leftMesh.rotation.y = Math.PI / 2;
  registerInteractive(registry, leftMesh, "left_panel");
  leftGroup.add(leftMesh);

  const usbLblTex = createLabelTexture(
    registry,
    "USB MiFi ACCESS",
    256,
    48,
    "#a855f7",
    "rgba(0,0,0,0)",
    24,
  );
  const usbLblPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.55),
    new THREE.MeshBasicMaterial({ map: usbLblTex, transparent: true, depthWrite: false }),
  );
  usbLblPlane.rotation.y = -Math.PI / 2;
  usbLblPlane.position.set(-WALL_T / 2 - 0.02, 1.05, 3.4);
  leftGroup.add(usbLblPlane);

  const leftX = -ENC_W / 2 + WALL_T / 2;
  leftGroup.position.set(leftX, 0, 0);
  scene.add(leftGroup);
  registerExplodable(
    registry,
    leftGroup,
    new THREE.Vector3(leftX, 0, 0),
    new THREE.Vector3(-5.2, 0, 0),
  );

  // 7. Right panel (+X)
  const rightGroup = new THREE.Group();
  const rightSlots: AcrylicSlot[] = [];
  for (let i = -6; i <= 6; i++) {
    rightSlots.push({ type: "rect", x: i * 1.1, y: 0, w: 0.3, h: 2.3 });
  }
  const rightMesh = createAcrylicSheet(registry, ENC_D, INNER_H, WALL_T, rightSlots);
  rightMesh.rotation.y = Math.PI / 2;
  registerInteractive(registry, rightMesh, "right_panel");
  rightGroup.add(rightMesh);

  const rightX = ENC_W / 2 - WALL_T / 2;
  rightGroup.position.set(rightX, 0, 0);
  scene.add(rightGroup);
  registerExplodable(
    registry,
    rightGroup,
    new THREE.Vector3(rightX, 0, 0),
    new THREE.Vector3(5.2, 0, 0),
  );
}

function buildDimensionAnnotations(registry: SceneRegistry): THREE.Group {
  const dimensionGroup = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.6,
  });

  function addDimLine(
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    labelText: string,
    labelPos: THREE.Vector3,
    rotX: number,
    rotY: number,
  ) {
    dimensionGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2]), lineMat));
    const tickLen = 0.35;
    dimensionGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(p1.x, p1.y - tickLen, p1.z - tickLen),
          new THREE.Vector3(p1.x, p1.y + tickLen, p1.z + tickLen),
        ]),
        lineMat,
      ),
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(p2.x, p2.y - tickLen, p2.z - tickLen),
          new THREE.Vector3(p2.x, p2.y + tickLen, p2.z + tickLen),
        ]),
        lineMat,
      ),
    );

    const tex = createLabelTexture(
      registry,
      labelText,
      256,
      64,
      "#38bdf8",
      "rgba(9,13,22,0.85)",
      28,
    );
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 1.1),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }),
    );
    badge.position.copy(labelPos);
    badge.rotation.x = rotX;
    badge.rotation.y = rotY;
    dimensionGroup.add(badge);
  }

  addDimLine(
    new THREE.Vector3(-ENC_W / 2, -2.6, ENC_D / 2 + 2.2),
    new THREE.Vector3(ENC_W / 2, -2.6, ENC_D / 2 + 2.2),
    "240.0 mm",
    new THREE.Vector3(0, -2.55, ENC_D / 2 + 2.2),
    -Math.PI / 2,
    0,
  );
  addDimLine(
    new THREE.Vector3(ENC_W / 2 + 2.2, -2.6, -ENC_D / 2),
    new THREE.Vector3(ENC_W / 2 + 2.2, -2.6, ENC_D / 2),
    "175.0 mm",
    new THREE.Vector3(ENC_W / 2 + 2.2, -2.55, 0),
    -Math.PI / 2,
    Math.PI / 2,
  );
  addDimLine(
    new THREE.Vector3(ENC_W / 2 + 1.8, -ENC_H / 2, ENC_D / 2 + 1.8),
    new THREE.Vector3(ENC_W / 2 + 1.8, ENC_H / 2, ENC_D / 2 + 1.8),
    "42.0 mm",
    new THREE.Vector3(ENC_W / 2 + 3.4, 0, ENC_D / 2 + 1.8),
    0,
    Math.PI / 4,
  );

  return dimensionGroup;
}

/**
 * Membangun seluruh scene 3D CAD Enclosure Portable CBT 500 User lengkap dengan daftar part eksplosi & mesh interaktif.
 */
export function createPortableCadScene(): PortableCadSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d16);

  const registry: SceneRegistry = {
    explodableParts: [],
    interactiveMeshes: [],
    acrylicMaterials: [],
    hardwareMaterials: [],
    createdTextures: [],
  };

  addStudioEnvironment(scene);
  buildAcrylicEnclosure(scene, registry);

  const baseY = -ENC_H / 2 + WALL_T / 2;

  const mikrotikGroup = buildMikroTikHexS(registry);
  const mkPos = new THREE.Vector3(-5.5, baseY + WALL_T / 2 + 0.5 + 1.4, -0.3);
  mikrotikGroup.position.copy(mkPos);
  scene.add(mikrotikGroup);
  registerExplodable(registry, mikrotikGroup, mkPos, new THREE.Vector3(-1.4, 1.5, 0.3));

  const ruijieGroup = buildRuijieSwitch(registry);
  const rjPos = new THREE.Vector3(5.8, baseY + WALL_T / 2 + 0.5 + 1.3, 0.2);
  ruijieGroup.position.copy(rjPos);
  scene.add(ruijieGroup);
  registerExplodable(registry, ruijieGroup, rjPos, new THREE.Vector3(1.4, 1.5, 0.3));

  const usbGroup = buildUsbModem(registry);
  const usbPos = new THREE.Vector3(-10.8, baseY + WALL_T / 2 + 0.5 + 1.1, 3.4);
  usbGroup.position.copy(usbPos);
  scene.add(usbGroup);
  registerExplodable(registry, usbGroup, usbPos, new THREE.Vector3(-3.8, 1.5, 1.2));

  const jumperGroup = buildFlatUtpJumper(registry);
  const jmpPos = new THREE.Vector3(0, baseY + WALL_T / 2 + 0.5 + 1.2, 4.8);
  jumperGroup.position.copy(jmpPos);
  scene.add(jumperGroup);
  registerExplodable(registry, jumperGroup, jmpPos, new THREE.Vector3(0, 2.8, 2.4));

  const dimensionGroup = buildDimensionAnnotations(registry);
  scene.add(dimensionGroup);

  const dispose = () => {
    for (const tex of registry.createdTextures) {
      tex.dispose();
    }
    scene.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Line ||
        obj instanceof THREE.LineSegments
      ) {
        obj.geometry.dispose();
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of materials) {
          mat.dispose();
        }
      }
    });
  };

  return {
    scene,
    explodableParts: registry.explodableParts,
    interactiveMeshes: registry.interactiveMeshes,
    acrylicMaterials: registry.acrylicMaterials,
    hardwareMaterials: registry.hardwareMaterials,
    dimensionGroup,
    dispose,
  };
}
