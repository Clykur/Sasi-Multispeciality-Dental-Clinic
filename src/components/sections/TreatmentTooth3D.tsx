"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATH = "/models/molar.glb";
const MODEL_CENTER_Y = 0.365;

const COLORS = {
  ivory: "#F4EDE0",
  stained: "#C8AE6B",
  brightWhite: "#FCFBFA",
  glassTint: "#DCF0E8",
  teal: "#0A3F3F",
  tealMetal: "#1A5C5C",
  mint: "#C9E7DC",
  tartar: "#B99438",
  cavity: "#5A4636",
  filling: "#FAF9F5",
  pulpRed: "#BA4B45",
  pulpClean: "#F3F8F6",
};

interface PoseConfig {
  camPos: [number, number, number];
  lookAt: [number, number, number];
  rotY: number;
  rotX: number;
}

const TREATMENT_POSES: Record<string, PoseConfig> = {
  "root-canal": { camPos: [0.45, 0.2, 6.2], lookAt: [0, -0.05, 0], rotY: -0.22, rotX: 0.05 },
  "cosmetic-dentistry": { camPos: [0.95, 0.2, 6.0], lookAt: [0, 0.04, 0], rotY: 0.32, rotX: -0.04 },
  "teeth-whitening": { camPos: [0.25, 0.18, 6.2], lookAt: [0, 0.0, 0], rotY: -0.1, rotX: -0.05 },
  "dental-implants": { camPos: [0.65, 0.12, 7.1], lookAt: [0, -0.14, 0], rotY: 0.22, rotX: 0.06 },
  "braces-orthodontics": { camPos: [0, 0.22, 8.8], lookAt: [0, -0.08, 0], rotY: 0, rotX: 0.04 },
  "teeth-cleaning": { camPos: [0.95, 0.08, 6.0], lookAt: [0, -0.08, 0], rotY: -0.32, rotX: 0.04 },
  "crowns-bridges": { camPos: [0.65, 0.95, 6.5], lookAt: [0, 0.14, 0], rotY: 0.2, rotX: 0.06 },
  "general-checkup": { camPos: [0.35, 3.25, 4.6], lookAt: [0, 0.42, 0], rotY: 0.12, rotX: 0.18 },
};

const TARTAR_SPECS: { pos: [number, number, number]; scale: [number, number, number]; rot: [number, number, number] }[] = [
  { pos: [0.64, -0.04, 0.42], scale: [0.25, 0.12, 0.11], rot: [0.1, 0.9, 0.2] },
  { pos: [0.36, -0.12, 0.62], scale: [0.23, 0.11, 0.11], rot: [0.15, 0.5, -0.1] },
  { pos: [-0.08, -0.10, 0.68], scale: [0.25, 0.12, 0.11], rot: [0.05, -0.1, 0.1] },
  { pos: [-0.48, -0.06, 0.52], scale: [0.23, 0.11, 0.11], rot: [-0.1, -0.7, 0.15] },
  { pos: [0.58, -0.08, -0.46], scale: [0.23, 0.11, 0.11], rot: [0.1, 2.2, -0.1] },
  { pos: [-0.28, -0.10, -0.58], scale: [0.24, 0.11, 0.11], rot: [0.0, -2.6, 0.12] },
];

interface VertexData {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

function lerpVertex(a: VertexData, b: VertexData, t: number): VertexData {
  const nx = a.nx + (b.nx - a.nx) * t;
  const ny = a.ny + (b.ny - a.ny) * t;
  const nz = a.nz + (b.nz - a.nz) * t;
  const len = Math.hypot(nx, ny, nz) || 1;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    nx: nx / len,
    ny: ny / len,
    nz: nz / len,
  };
}

/**
 * Clips a mesh smoothly at horizontal plane y >= yCut (interpolating crossing
 * edges) and preserves original smooth vertex normals so the crown margin is
 * razor-clean with zero jagged steps or flat-shaded blocks.
 */
function createPlaneClippedShellGeometry(
  source: THREE.BufferGeometry,
  yCut: number,
  inflate: number
): THREE.BufferGeometry {
  const posAttr = source.getAttribute("position");
  const normAttr = source.getAttribute("normal");
  const indexAttr = source.getIndex();

  const positions: number[] = [];
  const normals: number[] = [];

  const getVert = (vi: number): VertexData => ({
    x: posAttr.getX(vi),
    y: posAttr.getY(vi),
    z: posAttr.getZ(vi),
    nx: normAttr ? normAttr.getX(vi) : 0,
    ny: normAttr ? normAttr.getY(vi) : 1,
    nz: normAttr ? normAttr.getZ(vi) : 0,
  });

  const pushVert = (v: VertexData) => {
    positions.push(v.x + v.nx * inflate, v.y + v.ny * inflate, v.z + v.nz * inflate);
    normals.push(v.nx, v.ny, v.nz);
  };

  const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;
  for (let i = 0; i < triCount; i++) {
    const i0 = indexAttr ? indexAttr.getX(i * 3) : i * 3;
    const i1 = indexAttr ? indexAttr.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(i * 3 + 2) : i * 3 + 2;

    const verts = [getVert(i0), getVert(i1), getVert(i2)];
    const inside = verts.filter((v) => v.y >= yCut);
    const outside = verts.filter((v) => v.y < yCut);

    if (inside.length === 0) continue;
    if (inside.length === 3) {
      pushVert(verts[0]);
      pushVert(verts[1]);
      pushVert(verts[2]);
    } else if (inside.length === 1) {
      const a = inside[0];
      const b = outside[0];
      const c = outside[1];
      const ab = lerpVertex(a, b, (yCut - a.y) / (b.y - a.y));
      const ac = lerpVertex(a, c, (yCut - a.y) / (c.y - a.y));
      pushVert(a);
      pushVert(ab);
      pushVert(ac);
    } else {
      const a = inside[0];
      const b = inside[1];
      const c = outside[0];
      const ac = lerpVertex(a, c, (yCut - a.y) / (c.y - a.y));
      const bc = lerpVertex(b, c, (yCut - b.y) / (c.y - b.y));
      pushVert(a);
      pushVert(b);
      pushVert(bc);
      pushVert(a);
      pushVert(bc);
      pushVert(ac);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

function createRegionShellGeometry(
  source: THREE.BufferGeometry,
  predicate: (x: number, y: number, z: number) => boolean,
  inflate: number
): THREE.BufferGeometry {
  const posAttr = source.getAttribute("position");
  const normAttr = source.getAttribute("normal");
  const indexAttr = source.getIndex();

  const positions: number[] = [];
  const normals: number[] = [];
  const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;

  for (let i = 0; i < triCount; i++) {
    const i0 = indexAttr ? indexAttr.getX(i * 3) : i * 3;
    const i1 = indexAttr ? indexAttr.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(i * 3 + 2) : i * 3 + 2;

    const ax = (posAttr.getX(i0) + posAttr.getX(i1) + posAttr.getX(i2)) / 3;
    const ay = (posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2)) / 3;
    const az = (posAttr.getZ(i0) + posAttr.getZ(i1) + posAttr.getZ(i2)) / 3;

    if (!predicate(ax, ay, az)) continue;

    for (const vi of [i0, i1, i2]) {
      const nx = normAttr ? normAttr.getX(vi) : 0;
      const ny = normAttr ? normAttr.getY(vi) : 1;
      const nz = normAttr ? normAttr.getZ(vi) : 0;
      positions.push(
        posAttr.getX(vi) + nx * inflate,
        posAttr.getY(vi) + ny * inflate,
        posAttr.getZ(vi) + nz * inflate
      );
      normals.push(nx, ny, nz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

function createSingleToothWireGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.30, 0.36, 0.36),
    new THREE.Vector3(-1.58, 0.36, 0.56),
    new THREE.Vector3(0, 0.36, 0.88),
    new THREE.Vector3(1.58, 0.36, 0.56),
    new THREE.Vector3(2.30, 0.36, 0.36),
  ]);
  return new THREE.TubeGeometry(curve, 64, 0.028, 16, false);
}

/**
 * Precision machined titanium implant fixture with real tapered threads carved
 * directly into the LatheGeometry profile (no floating torus rings).
 */
function createImplantFixtureGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.62),
    new THREE.Vector2(0.11, -1.60),
    new THREE.Vector2(0.18, -1.52),
  ];
  const threadCount = 8;
  const startY = -1.46;
  const endY = -0.52;
  const step = (endY - startY) / threadCount;
  for (let i = 0; i < threadCount; i++) {
    const t = i / threadCount;
    const innerR = THREE.MathUtils.lerp(0.18, 0.28, t);
    const outerR = THREE.MathUtils.lerp(0.24, 0.35, t);
    const y0 = startY + i * step;
    pts.push(new THREE.Vector2(innerR, y0));
    pts.push(new THREE.Vector2(outerR, y0 + step * 0.42));
    pts.push(new THREE.Vector2(innerR, y0 + step * 0.82));
  }
  // Smooth machined platform neck
  pts.push(new THREE.Vector2(0.32, -0.44));
  pts.push(new THREE.Vector2(0.36, -0.37));
  pts.push(new THREE.Vector2(0.34, -0.33));
  pts.push(new THREE.Vector2(0.0, -0.33));

  const geo = new THREE.LatheGeometry(pts, 48);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tapered emergence-profile abutment collar bridging the implant platform
 * smoothly up into the molar crown base.
 */
function createAbutmentGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.31, -0.34),
    new THREE.Vector2(0.34, -0.28),
    new THREE.Vector2(0.42, -0.18),
    new THREE.Vector2(0.50, -0.11),
    new THREE.Vector2(0.48, -0.07),
    new THREE.Vector2(0.0, -0.07),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.computeVertexNormals();
  return geo;
}

const TREATMENT_STAGE_LABELS: Record<string, readonly string[]> = {
  "root-canal": [
    "Decay reaches the pulp",
    "Cross-section reveals canals",
    "Infected pulp removed",
    "Canals cleaned & disinfected",
    "Canals filled & sealed",
    "Restored with crown",
  ],
  "cosmetic-dentistry": [
    "Chipped edge & worn enamel",
    "Composite bonding shaped",
    "Shade-matched restoration",
    "Seamless natural finish",
  ],
  "teeth-whitening": [
    "Yellowing & surface stains",
    "Stains gently lifted",
    "Brighter natural shade",
    "Clean glossy finish",
  ],
  "dental-implants": [
    "Missing tooth space",
    "Titanium post placed",
    "Abutment collar secured",
    "Custom crown restored",
  ],
  "braces-orthodontics": [
    "Three-tooth arch aligned",
    "Brackets positioned",
    "Archwire guides pressure",
    "Balanced smile alignment",
  ],
  "teeth-cleaning": [
    "Tartar along the gumline",
    "Scaling loosens deposits",
    "Polish ring clears surface",
    "Clean smooth enamel",
  ],
  "crowns-bridges": [
    "Weakened tooth prepared",
    "Custom crown lowered",
    "Crown rotated into fit",
    "Protected & sealed",
  ],
  "general-checkup": [
    "Routine oral examination",
    "Early cavity spotted",
    "Decayed area cleared",
    "Sealed with white cement",
  ],
};

function TreatmentRig({
  treatmentId,
  onStageChange,
  scrollProgressRef,
}: {
  treatmentId: string;
  onStageChange?: (label: string | null) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const gltf = useGLTF(MODEL_PATH);

  const stageRef = useRef<THREE.Group>(null);
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const phaseTimeRef = useRef(0);
  const lastTreatmentRef = useRef(treatmentId);
  const lastStageIdxRef = useRef(-1);
  const lastLabelRef = useRef<string | null>(null);
  const smoothedProcedureRef = useRef(0);

  const enamelMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const dentinMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const pulpMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const dentinMeshRef = useRef<THREE.Mesh>(null);
  const pulpMeshRef = useRef<THREE.Mesh>(null);
  const rcDecayRef = useRef<THREE.Mesh>(null);
  const rcRinseRingRef = useRef<THREE.Mesh>(null);
  const rcCrownGroupRef = useRef<THREE.Group>(null);
  const crownGroupRef = useRef<THREE.Group>(null);
  const veneerGroupRef = useRef<THREE.Group>(null);
  const implantGroupRef = useRef<THREE.Group>(null);
  const implantPostRef = useRef<THREE.Group>(null);
  const implantAbutmentRef = useRef<THREE.Mesh>(null);
  const implantCrownRef = useRef<THREE.Mesh>(null);
  const cosmeticChipRef = useRef<THREE.Mesh>(null);
  const cosmeticBondRef = useRef<THREE.Mesh>(null);
  const cosmeticShellRef = useRef<THREE.Mesh>(null);
  const bracesGroupRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const polishRingRef = useRef<THREE.Mesh>(null);
  const whiteningHaloRef = useRef<THREE.Mesh>(null);
  const reticleRef = useRef<THREE.Mesh>(null);
  const tartarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const cavityRef = useRef<THREE.Mesh>(null);
  const fillingRef = useRef<THREE.Mesh>(null);

  const geos = useMemo(() => {
    let foundEnamel: THREE.BufferGeometry | null = null;
    let foundPulp: THREE.BufferGeometry | null = null;
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.name.toLowerCase().includes("enamel")) foundEnamel = mesh.geometry;
        if (mesh.name.toLowerCase().includes("pulp")) foundPulp = mesh.geometry;
      }
    });

    const enamelGeo = foundEnamel ?? new THREE.SphereGeometry(0.9, 32, 32);
    const pulpGeo = foundPulp ?? new THREE.SphereGeometry(0.3, 20, 20);

    const crownCapGeo = createPlaneClippedShellGeometry(enamelGeo, -0.05, 0.068);
    const veneerGeo = createRegionShellGeometry(
      enamelGeo,
      (_x, y, z) => y > -0.08 && y < 1.0 && z > 0.25,
      0.068
    );
    const implantCrownGeo = createPlaneClippedShellGeometry(enamelGeo, -0.18, 0);

    return {
      enamelGeo,
      pulpGeo,
      crownCapGeo,
      veneerGeo,
      implantCrownGeo,
      wireGeo: createSingleToothWireGeometry(),
      bracketBaseGeo: new THREE.BoxGeometry(0.36, 0.28, 0.09),
      bracketWingGeo: new THREE.BoxGeometry(0.09, 0.11, 0.10),
      bracketTieGeo: new THREE.TorusGeometry(0.145, 0.022, 14, 28),
      implantScrewGeo: createImplantFixtureGeometry(),
      implantThreadGeo: new THREE.TorusGeometry(0.31, 0.038, 12, 32),
      abutmentGeo: createAbutmentGeometry(),
      tartarGeo: new THREE.DodecahedronGeometry(0.55, 1),
      spotGeo: new THREE.SphereGeometry(0.18, 24, 20),
      ringGeo: new THREE.TorusGeometry(1.12, 0.018, 16, 72),
      reticleGeo: new THREE.TorusGeometry(1.22, 0.016, 14, 72),
      crownRimGeo: new THREE.TorusGeometry(0.76, 0.026, 14, 64),
    };
  }, [gltf.scene]);

  const materials = useMemo(() => {
    const enamel = new THREE.MeshPhysicalMaterial({
      color: COLORS.ivory,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.52,
      envMapIntensity: 1.35,
      sheen: 0.25,
      sheenColor: new THREE.Color(COLORS.mint),
    });
    const dentin = new THREE.MeshStandardMaterial({
      color: "#E8D8B9",
      roughness: 0.65,
      metalness: 0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const pulp = new THREE.MeshStandardMaterial({
      color: COLORS.pulpRed,
      emissive: new THREE.Color(COLORS.pulpRed),
      emissiveIntensity: 0.35,
      roughness: 0.36,
    });
    const crownCap = new THREE.MeshPhysicalMaterial({
      color: COLORS.brightWhite,
      roughness: 0.11,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.45,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const implantCrown = new THREE.MeshPhysicalMaterial({
      color: COLORS.ivory,
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.52,
      envMapIntensity: 1.35,
      sheen: 0.25,
      sheenColor: new THREE.Color(COLORS.mint),
      side: THREE.FrontSide,
    });
    const veneer = new THREE.MeshPhysicalMaterial({
      color: COLORS.brightWhite,
      roughness: 0.08,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.55,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const titanium = new THREE.MeshStandardMaterial({
      color: "#6B8280",
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 1.4,
    });
    const metalLight = new THREE.MeshStandardMaterial({
      color: "#DCEBE7",
      roughness: 0.14,
      metalness: 0.92,
      envMapIntensity: 1.5,
    });
    return { enamel, dentin, pulp, crownCap, implantCrown, veneer, titanium, metalLight };
  }, []);

  useEffect(() => {
    enamelMatRef.current = materials.enamel;
    dentinMatRef.current = materials.dentin;
    pulpMatRef.current = materials.pulp;
    return () => {
      Object.values(geos).forEach((g) => {
        if (g !== geos.enamelGeo && g !== geos.pulpGeo) g.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geos, materials]);

  const ivoryColor = useMemo(() => new THREE.Color(COLORS.ivory), []);
  const wornEnamelColor = useMemo(() => new THREE.Color("#DDD3C0"), []);
  const stainedColor = useMemo(() => new THREE.Color(COLORS.stained), []);
  const whiteColor = useMemo(() => new THREE.Color(COLORS.brightWhite), []);
  const glassColor = useMemo(() => new THREE.Color(COLORS.glassTint), []);
  const redColor = useMemo(() => new THREE.Color(COLORS.pulpRed), []);
  const mintRinseColor = useMemo(() => new THREE.Color("#8CE0C7"), []);
  const cleanColor = useMemo(() => new THREE.Color(COLORS.pulpClean), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (lastTreatmentRef.current !== treatmentId) {
      lastTreatmentRef.current = treatmentId;
      phaseTimeRef.current = 0;
      lastStageIdxRef.current = -1;
    } else {
      phaseTimeRef.current += dt;
    }
    const localT = phaseTimeRef.current;

    const pose = TREATMENT_POSES[treatmentId] ?? TREATMENT_POSES["root-canal"];

    // Smooth cinema-like camera orbit & perspective shifts
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pose.camPos[0], 3.1, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pose.camPos[1], 3.1, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pose.camPos[2], 3.1, dt);
    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, pose.lookAt[0], 3.2, dt);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, pose.lookAt[1], 3.2, dt);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, pose.lookAt[2], 3.2, dt);
    camera.lookAt(currentLookAt.current);

    // Keep the tooth 100% VISIBLE inside the camera frustum at all times:
    // Scroll down (0 -> 1): glides smoothly from BOTTOM (-0.72) -> CENTER (0) -> TOP (+0.72)
    // Scroll up   (1 -> 0): reverses smoothly from TOP (+0.72) -> CENTER (0) -> BOTTOM (-0.72)
    let glideOffsetY = 0;
    let focusScale = 1;
    if (scrollProgressRef) {
      const sp = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      const easeInOut = (x: number) => x * x * (3 - 2 * x);
      const maxGlide = treatmentId === "dental-implants" || treatmentId === "braces-orthodontics" ? 0.22 : 0.45;
      if (sp < 0.25) {
        const u = easeInOut(sp / 0.25);
        glideOffsetY = THREE.MathUtils.lerp(-maxGlide, 0, u);
        focusScale = THREE.MathUtils.lerp(0.95, 1.0, u);
      } else if (sp > 0.75) {
        const ex = easeInOut((sp - 0.75) / 0.25);
        glideOffsetY = THREE.MathUtils.lerp(0, maxGlide, ex);
        focusScale = THREE.MathUtils.lerp(1.0, 0.95, ex);
      }
    }

    // Natural continuous 3D rotation & subtle breathing float
    if (stageRef.current) {
      const targetRotY = pose.rotY + Math.sin(t * 0.55) * 0.16;
      const targetRotX = pose.rotX + Math.sin(t * 0.4) * 0.035;
      const targetPosY = glideOffsetY + Math.sin(t * 1.15) * 0.04;
      stageRef.current.position.y = THREE.MathUtils.damp(stageRef.current.position.y, targetPosY, 5.2, dt);
      stageRef.current.scale.setScalar(
        THREE.MathUtils.damp(stageRef.current.scale.x, focusScale, 5.2, dt)
      );
      stageRef.current.rotation.y = THREE.MathUtils.damp(stageRef.current.rotation.y, targetRotY, 3.2, dt);
      stageRef.current.rotation.x = THREE.MathUtils.damp(stageRef.current.rotation.x, targetRotX, 3.2, dt);
    }

    const isRootCanal = treatmentId === "root-canal";
    const isCosmetic = treatmentId === "cosmetic-dentistry";
    const isWhitening = treatmentId === "teeth-whitening";
    const isImplant = treatmentId === "dental-implants";
    const isBraces = treatmentId === "braces-orthodontics";
    const isCleaning = treatmentId === "teeth-cleaning";
    const isCrown = treatmentId === "crowns-bridges";
    const isCheckup = treatmentId === "general-checkup";

    // Drive EVERY treatment procedure directly from scroll progress (with gentle damping).
    // Falls back to a smooth repeating time loop on mobile accordions where no scrollRef is passed.
    const targetProcedureT = scrollProgressRef
      ? THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1)
      : (localT % (isRootCanal ? 8.4 : 6.4)) / (isRootCanal ? 8.4 : 6.4);
    if (scrollProgressRef) {
      smoothedProcedureRef.current = THREE.MathUtils.damp(
        smoothedProcedureRef.current,
        targetProcedureT,
        5.5,
        dt
      );
    } else {
      smoothedProcedureRef.current = targetProcedureT;
    }
    const procedureT = smoothedProcedureRef.current;

    // Smooth before->after progress (0=initial problem, 1=completed clean result)
    const beforeAfterT = procedureT;
    const cosmeticT = procedureT;

    // Ensure caption always matches current treatment (never keeps previous treatment's text)
    const stageLabels = TREATMENT_STAGE_LABELS[treatmentId] ?? [];
    const rcCycle = isRootCanal ? procedureT : 0;
    const stageIdx = stageLabels.length
      ? Math.min(stageLabels.length - 1, Math.floor(procedureT * stageLabels.length))
      : -1;
    const nextLabel = stageIdx >= 0 ? stageLabels[stageIdx] : null;
    if (onStageChange && nextLabel !== lastLabelRef.current) {
      lastLabelRef.current = nextLabel;
      lastStageIdxRef.current = stageIdx;
      onStageChange(nextLabel);
    }

    // Enamel color & translucency transition
    if (enamelMatRef.current) {
      const rcEnamelOpacity =
        rcCycle < 0.16
          ? THREE.MathUtils.lerp(0.95, 0.72, rcCycle / 0.16)
          : rcCycle < 0.80
            ? 0.16
            : THREE.MathUtils.lerp(0.16, 1.0, Math.min(1, (rcCycle - 0.80) / 0.14));

      const targetOpacity = isRootCanal ? rcEnamelOpacity : isImplant ? 0.0 : 1.0;
      enamelMatRef.current.opacity = THREE.MathUtils.damp(enamelMatRef.current.opacity, targetOpacity, 5.5, dt);
      enamelMatRef.current.transparent = enamelMatRef.current.opacity < 0.99;
      enamelMatRef.current.depthWrite = enamelMatRef.current.opacity > 0.7;

      if (isWhitening) {
        tempColor.lerpColors(stainedColor, whiteColor, beforeAfterT);
      } else if (isCosmetic) {
        tempColor.lerpColors(wornEnamelColor, whiteColor, cosmeticT);
      } else if (isCleaning) {
        tempColor.lerpColors(ivoryColor, whiteColor, beforeAfterT);
      } else if (isRootCanal && rcCycle < 0.80) {
        tempColor.copy(glassColor);
      } else {
        tempColor.copy(ivoryColor);
      }
      enamelMatRef.current.color.lerp(tempColor, Math.min(1, dt * 6));
      enamelMatRef.current.roughness = THREE.MathUtils.damp(
        enamelMatRef.current.roughness,
        isRootCanal && rcCycle < 0.80
          ? 0.05
          : isCosmetic
            ? THREE.MathUtils.lerp(0.42, 0.08, cosmeticT)
            : isWhitening || isCleaning
              ? THREE.MathUtils.lerp(0.46, 0.10, beforeAfterT)
              : 0.2,
        5,
        dt
      );
      enamelMatRef.current.clearcoat = THREE.MathUtils.damp(
        enamelMatRef.current.clearcoat,
        isCosmetic
          ? THREE.MathUtils.lerp(0.3, 1.0, cosmeticT)
          : isWhitening || isCleaning
            ? THREE.MathUtils.lerp(0.28, 1.0, beforeAfterT)
            : 1.0,
        5,
        dt
      );
      enamelMatRef.current.clearcoatRoughness = THREE.MathUtils.damp(
        enamelMatRef.current.clearcoatRoughness,
        isCosmetic ? THREE.MathUtils.lerp(0.32, 0.02, cosmeticT) : 0.06,
        5,
        dt
      );
    }

    // Root canal internal anatomy: dentin, decay, pulp removal, disinfecting rinse, seal & crown
    if (dentinMeshRef.current && dentinMatRef.current) {
      const showDentin = isRootCanal && rcCycle >= 0.12 && rcCycle <= 0.88;
      dentinMeshRef.current.visible = showDentin;
      if (showDentin) {
        const dOp =
          rcCycle < 0.24
            ? ((rcCycle - 0.12) / 0.12) * 0.28
            : rcCycle > 0.76
              ? ((0.88 - rcCycle) / 0.12) * 0.28
              : 0.28;
        dentinMatRef.current.opacity = dOp;
      }
    }

    if (rcDecayRef.current) {
      const showDecay = isRootCanal && rcCycle < 0.42;
      rcDecayRef.current.visible = showDecay;
      if (showDecay) {
        const fadeOut = rcCycle < 0.28 ? 1 : 1 - (rcCycle - 0.28) / 0.14;
        rcDecayRef.current.scale.set(fadeOut * 1.15, fadeOut * 0.65, fadeOut * 1.15);
      }
    }

    if (pulpMeshRef.current && pulpMatRef.current) {
      pulpMeshRef.current.visible = isRootCanal;
      if (isRootCanal) {
        if (rcCycle < 0.34) {
          // Stage 1-2: infected red pulp pulsing clearly inside
          pulpMatRef.current.color.copy(redColor);
          pulpMatRef.current.emissive.copy(redColor);
          pulpMatRef.current.emissiveIntensity = 0.42 + Math.sin(t * 4) * 0.12;
          pulpMatRef.current.opacity = 1;
          pulpMatRef.current.transparent = false;
          pulpMeshRef.current.scale.set(1, 1, 1);
        } else if (rcCycle < 0.52) {
          // Stage 3: infected pulp removed cleanly
          const k = (rcCycle - 0.34) / 0.18;
          pulpMatRef.current.color.copy(redColor);
          pulpMatRef.current.emissive.copy(redColor);
          pulpMatRef.current.emissiveIntensity = 0.25 * (1 - k);
          pulpMatRef.current.transparent = true;
          pulpMatRef.current.opacity = Math.max(0.08, 1 - k * 0.92);
          pulpMeshRef.current.scale.set(1 - k * 0.35, 1, 1 - k * 0.35);
        } else if (rcCycle < 0.68) {
          // Stage 4: canals cleaned, disinfected & shaped with mint glow
          const k = (rcCycle - 0.52) / 0.16;
          pulpMatRef.current.color.copy(mintRinseColor);
          pulpMatRef.current.emissive.copy(mintRinseColor);
          pulpMatRef.current.emissiveIntensity = 0.65 + Math.sin(k * Math.PI) * 0.45;
          pulpMatRef.current.transparent = true;
          pulpMatRef.current.opacity = 0.85;
          pulpMeshRef.current.scale.set(0.88, 1, 0.88);
        } else {
          // Stage 5-6: canals filled & sealed in clean white biocompatibility material
          const k = Math.min(1, (rcCycle - 0.68) / 0.12);
          tempColor.lerpColors(mintRinseColor, cleanColor, k);
          pulpMatRef.current.color.copy(tempColor);
          pulpMatRef.current.emissive.copy(cleanColor);
          pulpMatRef.current.emissiveIntensity = 0.32;
          pulpMatRef.current.transparent = rcCycle > 0.86;
          pulpMatRef.current.opacity = rcCycle > 0.86 ? Math.max(0.2, 1 - (rcCycle - 0.86) * 5) : 1;
          pulpMeshRef.current.scale.set(THREE.MathUtils.lerp(0.88, 1.0, k), 1, THREE.MathUtils.lerp(0.88, 1.0, k));
        }
      }
    }

    if (rcRinseRingRef.current) {
      const showRinse = isRootCanal && rcCycle >= 0.52 && rcCycle <= 0.68;
      rcRinseRingRef.current.visible = showRinse;
      if (showRinse) {
        const k = (rcCycle - 0.52) / 0.16;
        rcRinseRingRef.current.position.y = THREE.MathUtils.lerp(0.85, -1.25, k);
      }
    }

    if (rcCrownGroupRef.current) {
      const showRcCrown = isRootCanal && rcCycle >= 0.82;
      rcCrownGroupRef.current.visible = showRcCrown;
      if (showRcCrown) {
        const k = Math.min(1, (rcCycle - 0.82) / 0.14);
        const eased = k * k * (3 - 2 * k);
        rcCrownGroupRef.current.position.y = THREE.MathUtils.lerp(1.25, 0, eased);
        rcCrownGroupRef.current.rotation.y = (1 - eased) * 0.45;
      }
    }

    // Unified 0->1 scroll-synced (or looped on mobile) animation phase
    const loopPhase = procedureT;
    const easeInOut = (x: number) => x * x * (3 - 2 * x);
    const stageProgress = (start: number, end: number) =>
      easeInOut(THREE.MathUtils.clamp((loopPhase - start) / (end - start), 0, 1));

    // Single/3-tooth detailed braces: animate subtly crooked -> aligned
    if (bracesGroupRef.current) {
      bracesGroupRef.current.visible = isBraces;
      if (isBraces) {
        const align = stageProgress(0.18, 0.78);
        const left = bracesGroupRef.current.children[0];
        const right = bracesGroupRef.current.children[1];
        if (left) {
          left.rotation.z = THREE.MathUtils.lerp(-0.14, 0, align);
          left.position.y = THREE.MathUtils.lerp(0.16, 0.04, align);
          left.position.x = THREE.MathUtils.lerp(-2.05, -1.82, align);
        }
        if (right) {
          right.rotation.z = THREE.MathUtils.lerp(0.14, 0, align);
          right.position.y = THREE.MathUtils.lerp(-0.08, 0.04, align);
          right.position.x = THREE.MathUtils.lerp(2.05, 1.82, align);
        }
      }
    }

    // Crown cap descends, rotates into alignment, and seats cleanly (loops)
    if (crownGroupRef.current) {
      crownGroupRef.current.visible = isCrown;
      if (isCrown) {
        const seat = stageProgress(0.14, 0.72);
        crownGroupRef.current.position.y = THREE.MathUtils.lerp(1.42, 0, seat);
        crownGroupRef.current.rotation.y = (1 - seat) * 0.7;
      }
    }

    // Cosmetic Dentistry: chipped edge -> composite bonding -> shade-matched high-gloss restoration
    if (veneerGroupRef.current) {
      veneerGroupRef.current.visible = false;
    }
    if (cosmeticChipRef.current && cosmeticBondRef.current && cosmeticShellRef.current) {
      cosmeticChipRef.current.visible = isCosmetic;
      cosmeticBondRef.current.visible = isCosmetic;
      cosmeticShellRef.current.visible = isCosmetic;
      if (isCosmetic) {
        const chipFade = stageProgress(0.20, 0.45);
        cosmeticChipRef.current.visible = chipFade < 0.98;
        cosmeticChipRef.current.scale.setScalar(Math.max(0.001, (1 - chipFade) * 1.15));

        const bondBuild = stageProgress(0.24, 0.56);
        cosmeticBondRef.current.visible = bondBuild > 0.02 && bondBuild < 0.96;
        cosmeticBondRef.current.scale.set(
          Math.max(0.001, bondBuild * 1.1),
          Math.max(0.001, bondBuild * 0.62),
          Math.max(0.001, bondBuild * 0.85)
        );

        // No half-tooth fitted shell seam: the full tooth blends seamlessly into high-gloss porcelain
        cosmeticShellRef.current.visible = false;
      }
    }

    // Dental implant: 1. titanium post rises & rotates in, 2. abutment collar locks on, 3. crown seats flush
    if (implantGroupRef.current) {
      implantGroupRef.current.visible = isImplant;
      if (isImplant) {
        implantGroupRef.current.position.y = 0.08;
        if (implantPostRef.current) {
          const postIn = stageProgress(0.06, 0.34);
          implantPostRef.current.position.y = THREE.MathUtils.lerp(-0.55, 0, postIn);
          implantPostRef.current.rotation.y = (1 - postIn) * Math.PI * 1.2;
        }
        if (implantAbutmentRef.current) {
          const abutIn = stageProgress(0.30, 0.58);
          implantAbutmentRef.current.visible = abutIn > 0.02;
          implantAbutmentRef.current.position.y = THREE.MathUtils.lerp(0.5, 0, abutIn);
        }
        if (implantCrownRef.current) {
          const crownIn = stageProgress(0.56, 0.86);
          implantCrownRef.current.visible = crownIn > 0.02;
          implantCrownRef.current.position.y = THREE.MathUtils.lerp(1.05, 0.02, crownIn);
        }
      }
    }

    // Tartar patches only appear during Cleaning (removed from Teeth Whitening)
    tartarRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = isCleaning;
      if (isCleaning) {
        const delay = idx * 0.08;
        const vanish = Math.min(1, Math.max(0, (beforeAfterT - delay) / 0.55));
        const remain = 1 - vanish;
        const spec = TARTAR_SPECS[idx];
        const s = Math.max(0.001, remain);
        mesh.scale.set(spec.scale[0] * s, spec.scale[1] * s, spec.scale[2] * s);
        mesh.visible = remain > 0.02;
      }
    });
    if (polishRingRef.current) {
      const showSweep = isCleaning || isWhitening;
      polishRingRef.current.visible = showSweep;
      if (isWhitening) {
        polishRingRef.current.position.y = THREE.MathUtils.lerp(1.15, -1.15, beforeAfterT);
      } else if (isCleaning) {
        polishRingRef.current.position.y = THREE.MathUtils.lerp(-1.05, 1.05, beforeAfterT);
      }
    }

    // Back halo ring removed from Teeth Whitening
    if (whiteningHaloRef.current) {
      whiteningHaloRef.current.visible = false;
    }

    // Check-up: scanning circle removed; clear occlusal cavity -> white cement filling
    if (scanRingRef.current) {
      scanRingRef.current.visible = false;
    }
    if (reticleRef.current) {
      reticleRef.current.visible = false;
    }
    if (cavityRef.current && fillingRef.current) {
      cavityRef.current.visible = isCheckup;
      fillingRef.current.visible = isCheckup;
      if (isCheckup) {
        const fillProgress = procedureT;
        const cavityRemain = Math.max(0, 1 - fillProgress * 1.45);
        cavityRef.current.visible = cavityRemain > 0.02;
        cavityRef.current.scale.set(
          Math.max(0.001, cavityRemain * 1.25),
          Math.max(0.001, cavityRemain * 0.45),
          Math.max(0.001, cavityRemain * 1.25)
        );
        const cementScale = Math.max(0.001, Math.min(1, (fillProgress - 0.15) / 0.75));
        fillingRef.current.visible = fillProgress > 0.15;
        fillingRef.current.position.y = THREE.MathUtils.lerp(0.84, 0.99, cementScale);
        fillingRef.current.scale.set(
          cementScale * 1.42,
          cementScale * 0.56,
          cementScale * 1.42
        );
      }
    }
  });

  return (
    <group ref={stageRef}>
      <group position={[0, MODEL_CENTER_Y, 0]}>
        {/* Single large 3D molar tooth (hidden immediately during Dental Implants to prevent overlap) */}
        <mesh
          geometry={geos.enamelGeo}
          material={materials.enamel}
          visible={treatmentId !== "dental-implants"}
        />
        {/* Inner dentin layer revealed during root canal cross-section */}
        <mesh
          ref={dentinMeshRef}
          geometry={geos.enamelGeo}
          material={materials.dentin}
          scale={0.86}
          visible={false}
        />
        <mesh
          ref={pulpMeshRef}
          geometry={geos.pulpGeo}
          material={materials.pulp}
          visible={treatmentId === "root-canal"}
        />
        {/* Internal decay reaching the pulp at the start of Root Canal */}
        <mesh
          ref={rcDecayRef}
          geometry={geos.spotGeo}
          position={[0.06, 0.88, 0.1]}
          visible={false}
        >
          <meshStandardMaterial color={COLORS.cavity} roughness={0.88} />
        </mesh>
        {/* Disinfecting mint rinse ring sweeping down the canals */}
        <mesh
          ref={rcRinseRingRef}
          geometry={geos.ringGeo}
          rotation={[Math.PI / 2, 0, 0]}
          scale={0.68}
          visible={false}
        >
          <meshStandardMaterial
            color="#8CE0C7"
            emissive="#8CE0C7"
            emissiveIntensity={1.6}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Final crown restored over the sealed root canal tooth */}
        <group ref={rcCrownGroupRef} visible={false}>
          <mesh geometry={geos.crownCapGeo} material={materials.crownCap} />
        </group>

        {/* 3-tooth braces arch: duplicated side molars + 4-wing stainless brackets + curved archwire */}
        <group ref={bracesGroupRef} visible={false}>
          <group position={[-1.78, 0.04, -0.20]} rotation={[0, 0.26, 0]} scale={0.86}>
            <mesh geometry={geos.enamelGeo} material={materials.enamel} />
            <group position={[0, 0.36, 0.81]} scale={0.9}>
              <mesh geometry={geos.bracketBaseGeo} material={materials.titanium} />
              <mesh geometry={geos.bracketWingGeo} position={[-0.11, 0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[0.11, 0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[-0.11, -0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[0.11, -0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketTieGeo} position={[0, 0, 0.055]}>
                <meshStandardMaterial color={COLORS.mint} roughness={0.32} />
              </mesh>
            </group>
          </group>

          <group position={[1.78, 0.04, -0.20]} rotation={[0, -0.26, 0]} scale={0.86}>
            <mesh geometry={geos.enamelGeo} material={materials.enamel} />
            <group position={[0, 0.36, 0.81]} scale={0.9}>
              <mesh geometry={geos.bracketBaseGeo} material={materials.titanium} />
              <mesh geometry={geos.bracketWingGeo} position={[-0.11, 0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[0.11, 0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[-0.11, -0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketWingGeo} position={[0.11, -0.09, 0.04]} material={materials.metalLight} />
              <mesh geometry={geos.bracketTieGeo} position={[0, 0, 0.055]}>
                <meshStandardMaterial color={COLORS.mint} roughness={0.32} />
              </mesh>
            </group>
          </group>

          <mesh geometry={geos.wireGeo} material={materials.metalLight} />
          <group position={[0, 0.36, 0.84]}>
            <mesh geometry={geos.bracketBaseGeo} material={materials.titanium} />
            <mesh geometry={geos.bracketWingGeo} position={[-0.11, 0.09, 0.04]} material={materials.metalLight} />
            <mesh geometry={geos.bracketWingGeo} position={[0.11, 0.09, 0.04]} material={materials.metalLight} />
            <mesh geometry={geos.bracketWingGeo} position={[-0.11, -0.09, 0.04]} material={materials.metalLight} />
            <mesh geometry={geos.bracketWingGeo} position={[0.11, -0.09, 0.04]} material={materials.metalLight} />
            <mesh geometry={geos.bracketTieGeo} position={[0, 0, 0.055]}>
              <meshStandardMaterial color={COLORS.mint} roughness={0.32} />
            </mesh>
          </group>
        </group>

        {/* Crown cap descending onto the tooth */}
        <group ref={crownGroupRef} visible={false}>
          <mesh geometry={geos.crownCapGeo} material={materials.crownCap} />
        </group>

        {/* Cosmetic Dentistry: visible chipped edge -> white composite bonding -> smooth porcelain finish */}
        <group ref={veneerGroupRef} visible={false}>
          <mesh geometry={geos.veneerGeo} material={materials.veneer} />
        </group>
        <mesh
          ref={cosmeticChipRef}
          geometry={geos.spotGeo}
          position={[0.52, 0.86, 0.56]}
          visible={false}
        >
          <meshStandardMaterial color="#8F785A" roughness={0.85} />
        </mesh>
        <mesh
          ref={cosmeticBondRef}
          geometry={geos.spotGeo}
          position={[0.52, 0.88, 0.58]}
          visible={false}
        >
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>
        <mesh
          ref={cosmeticShellRef}
          geometry={geos.crownCapGeo}
          material={materials.veneer}
          visible={false}
        />

        {/* Dental implant: machined LatheGeometry titanium post, emergence abutment, seamless crown */}
        <group ref={implantGroupRef} visible={false}>
          <group ref={implantPostRef}>
            <mesh geometry={geos.implantScrewGeo} material={materials.titanium} />
          </group>
          <mesh
            ref={implantAbutmentRef}
            geometry={geos.abutmentGeo}
            material={materials.metalLight}
          />
          <mesh
            ref={implantCrownRef}
            geometry={geos.implantCrownGeo}
            position={[0, 0.02, 0]}
            material={materials.implantCrown}
          />
        </group>

        {/* Tartar patches for Cleaning */}
        {TARTAR_SPECS.map((spec, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              tartarRefs.current[idx] = el;
            }}
            geometry={geos.tartarGeo}
            position={spec.pos}
            rotation={spec.rot}
            scale={spec.scale}
            visible={false}
          >
            <meshStandardMaterial color={COLORS.tartar} roughness={0.92} metalness={0} />
          </mesh>
        ))}

        {/* Cavity & smooth white cement filling for Check-ups & Fillings */}
        <mesh
          ref={cavityRef}
          geometry={geos.spotGeo}
          position={[0.04, 0.92, 0.08]}
          visible={false}
        >
          <meshStandardMaterial color="#6B5038" roughness={0.85} />
        </mesh>
        <mesh
          ref={fillingRef}
          geometry={geos.spotGeo}
          position={[0.04, 0.99, 0.08]}
          visible={false}
        >
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
            emissive="#FFFFFF"
            emissiveIntensity={0.14}
          />
        </mesh>
      </group>

      {/* Subtle procedural rings */}
      <mesh ref={scanRingRef} geometry={geos.ringGeo} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <meshStandardMaterial color={COLORS.teal} emissive={COLORS.mint} emissiveIntensity={1.2} transparent opacity={0.8} />
      </mesh>
      <mesh ref={polishRingRef} geometry={geos.ringGeo} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <meshStandardMaterial color={COLORS.mint} emissive={COLORS.mint} emissiveIntensity={1.4} transparent opacity={0.75} />
      </mesh>
      <mesh ref={whiteningHaloRef} geometry={geos.reticleGeo} visible={false}>
        <meshStandardMaterial color={COLORS.brightWhite} emissive={COLORS.mint} emissiveIntensity={1.0} transparent opacity={0.55} />
      </mesh>
      <mesh ref={reticleRef} geometry={geos.reticleGeo} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <meshStandardMaterial color={COLORS.teal} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

export function TreatmentTooth3D({
  treatmentId,
  compact = false,
  onStageChange,
  scrollProgressRef,
}: {
  treatmentId: string;
  compact?: boolean;
  onStageChange?: (label: string | null) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  return (
    <div
      className={`relative w-full bg-transparent ${compact ? "h-[220px]" : "h-[340px] xl:h-[400px]"
        }`}
    >
      <Canvas
        dpr={compact ? [1, 1.5] : [1, 2]}
        camera={{ position: [0.45, 0.2, 6.2], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        role="img"
        aria-label={`Interactive 3D tooth demonstrating ${treatmentId.replace(/-/g, " ")}`}
        className="h-full w-full"
      >
        {/* Studio lighting using drei Lightformers */}
        <Environment resolution={compact ? 128 : 256} frames={1}>
          <Lightformer form="rect" intensity={2.6} color="#FFFDF8" position={[5, 4, 5]} scale={[6, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={3.4} color="#D8F3EA" position={[-5, 2.5, -4]} scale={[3, 7, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.4} color="#FFFFFF" position={[4, 1, -5]} scale={[2.5, 6, 1]} target={[0, 0, 0]} />
          <Lightformer form="circle" intensity={1.2} color="#C9E7DC" position={[-4, -1, 4]} scale={4} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.0} color="#FFFFFF" position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[7, 3, 1]} />
        </Environment>

        <ambientLight intensity={0.36} color="#FAF8F3" />
        <directionalLight position={[4.5, 5.5, 4.5]} intensity={1.18} color="#FFFBF0" />
        <directionalLight position={[-4.5, 2, -3.5]} intensity={0.95} color="#C9E7DC" />

        <Suspense fallback={null}>
          <TreatmentRig
            treatmentId={treatmentId}
            onStageChange={onStageChange}
            scrollProgressRef={scrollProgressRef}
          />
        </Suspense>

        <ContactShadows
          position={[0, -1.78, 0]}
          opacity={0.34}
          scale={5.5}
          blur={2.4}
          far={3.5}
          color="#0A3F3F"
        />
      </Canvas>
    </div>
  );
}
