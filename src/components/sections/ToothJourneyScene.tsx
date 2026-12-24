"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";

const MODEL_PATH = "/models/molar.glb";

// Exact vertical center offset from molar.glb bounds ([-1.807, +1.078])
const MODEL_CENTER_Y = 0.365;

const COLORS = {
  enamel: "#F6F1E6",
  enamelGlass: "#DDF0EA",
  tartar: "#C9A84A",
  cavity: "#5A4636",
  filling: "#FAF9F5",
  pulpRed: "#B94943",
  pulpClean: "#F4F8F6",
  mint: "#C9E7DC",
  mintBright: "#E6FAF2",
  teal: "#0A3F3F",
  crownIvory: "#FCFAF5",
};

interface CameraPose {
  pos: [number, number, number];
  target: [number, number, number];
}

// One deliberate camera angle per step (slightly off-center on desktop)
const DESKTOP_POSES: CameraPose[] = [
  { pos: [-0.8, 0.25, 6.65], target: [-0.55, -0.02, 0] }, // 1. LOOK — wide hero
  { pos: [2.15, 0.05, 4.15], target: [-0.22, -0.18, 0] }, // 2. CLEAN — close surface
  { pos: [0.35, 4.35, 3.15], target: [-0.12, 0.85, 0] },  // 3. FILL — top view
  { pos: [-1.45, 0.15, 4.55], target: [-0.22, -0.12, 0] }, // 4. SAVE — inside view
  { pos: [1.45, 1.35, 6.25], target: [-0.42, 0.18, 0] },  // 5. CROWN — pull back
  { pos: [-0.55, 0.3, 6.45], target: [-0.48, 0.06, 0] },  // 6. ALIGN — front
];

// Centered poses for mobile where tooth occupies the top half
const MOBILE_POSES: CameraPose[] = [
  { pos: [-0.5, 0.25, 6.35], target: [0, -0.04, 0] },
  { pos: [1.9, 0.05, 4.35], target: [0, -0.16, 0] },
  { pos: [0.25, 4.45, 3.25], target: [0, 0.82, 0] },
  { pos: [-1.35, 0.15, 4.75], target: [0, -0.12, 0] },
  { pos: [1.25, 1.3, 6.2], target: [0, 0.15, 0] },
  { pos: [0.0, 0.28, 6.25], target: [0, 0.05, 0] },
];

const TARTAR_SPECS: { pos: [number, number, number]; scale: [number, number, number]; rot: [number, number, number] }[] = [
  { pos: [0.64, -0.04, 0.42], scale: [0.24, 0.11, 0.10], rot: [0.1, 0.9, 0.2] },
  { pos: [0.36, -0.12, 0.62], scale: [0.22, 0.10, 0.10], rot: [0.15, 0.5, -0.1] },
  { pos: [-0.08, -0.10, 0.68], scale: [0.24, 0.11, 0.10], rot: [0.05, -0.1, 0.1] },
  { pos: [-0.48, -0.06, 0.52], scale: [0.22, 0.10, 0.10], rot: [-0.1, -0.7, 0.15] },
  { pos: [0.58, -0.08, -0.46], scale: [0.22, 0.10, 0.10], rot: [0.1, 2.2, -0.1] },
  { pos: [-0.28, -0.10, -0.58], scale: [0.23, 0.10, 0.10], rot: [0.0, -2.6, 0.12] },
  { pos: [0.76, -0.02, 0.04], scale: [0.20, 0.12, 0.12], rot: [0.2, 1.55, 0.0] },
  { pos: [-0.74, -0.04, 0.08], scale: [0.20, 0.12, 0.12], rot: [-0.15, -1.5, 0.0] },
];

function smoothRange(t: number, start: number, end: number): number {
  const x = THREE.MathUtils.clamp((t - start) / (end - start), 0, 1);
  return x * x * (3 - 2 * x);
}

function stepWeight(progress: number, stepIndex: number): number {
  return 1 - THREE.MathUtils.clamp(Math.abs(progress - stepIndex), 0, 1);
}

function sampleCameraPose(poses: CameraPose[], progress: number, outPos: THREE.Vector3, outTarget: THREE.Vector3) {
  const maxIdx = poses.length - 1;
  const clamped = THREE.MathUtils.clamp(progress, 0, maxIdx);
  const idx = Math.min(Math.floor(clamped), maxIdx - 1);
  const frac = clamped - idx;
  const eased = frac * frac * (3 - 2 * frac);

  const a = poses[idx];
  const b = poses[idx + 1];

  outPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], eased),
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], eased),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], eased)
  );
  outTarget.set(
    THREE.MathUtils.lerp(a.target[0], b.target[0], eased),
    THREE.MathUtils.lerp(a.target[1], b.target[1], eased),
    THREE.MathUtils.lerp(a.target[2], b.target[2], eased)
  );
}

/**
 * Extracts the upper crown section of the molar enamel mesh and inflates it
 * slightly along its vertex normals so the crown cap and clear aligner fit the
 * real tooth contour seamlessly.
 */
function createCrownShellGeometry(
  source: THREE.BufferGeometry,
  yCutoff: number,
  inflate: number
): THREE.BufferGeometry {
  const posAttr = source.getAttribute("position");
  const normAttr = source.getAttribute("normal");
  const indexAttr = source.getIndex();

  const keptPositions: number[] = [];
  const keptNormals: number[] = [];

  const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;
  for (let i = 0; i < triCount; i++) {
    const i0 = indexAttr ? indexAttr.getX(i * 3) : i * 3;
    const i1 = indexAttr ? indexAttr.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(i * 3 + 2) : i * 3 + 2;

    const avgY = (posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2)) / 3;
    if (avgY < yCutoff) continue;

    for (const vi of [i0, i1, i2]) {
      const nx = normAttr ? normAttr.getX(vi) : 0;
      const ny = normAttr ? normAttr.getY(vi) : 1;
      const nz = normAttr ? normAttr.getZ(vi) : 0;
      keptPositions.push(
        posAttr.getX(vi) + nx * inflate,
        posAttr.getY(vi) + ny * inflate,
        posAttr.getZ(vi) + nz * inflate
      );
      keptNormals.push(nx, ny, nz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(keptPositions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(keptNormals, 3));
  geo.computeVertexNormals();
  return geo;
}

interface ToothRigProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}

function ToothRig({ progressRef, isMobile }: ToothRigProps) {
  const { camera } = useThree();
  const gltf = useGLTF(MODEL_PATH);

  const toothGroupRef = useRef<THREE.Group>(null);
  const smoothedProgressRef = useRef(0);
  const camPosGoal = useMemo(() => new THREE.Vector3(), []);
  const camTargetGoal = useMemo(() => new THREE.Vector3(), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(-0.55, -0.02, 0), []);

  const scanGroupRef = useRef<THREE.Group>(null);
  const scanRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const scanBandMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const polishGroupRef = useRef<THREE.Group>(null);
  const polishMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const tartarRefs = useRef<(THREE.Mesh | null)[]>([]);

  const cavityRef = useRef<THREE.Mesh>(null);
  const fillingRef = useRef<THREE.Mesh>(null);

  const crownGroupRef = useRef<THREE.Group>(null);
  const glintRingRef = useRef<THREE.Mesh>(null);
  const glintMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const alignerGroupRef = useRef<THREE.Group>(null);
  const alignerEdgeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const {
    enamelGeo,
    pulpGeo,
    crownShellGeo,
    alignerShellGeo,
    tartarGeo,
    spotGeo,
    scanRingGeo,
    scanBandGeo,
    polishArcGeo,
    glintRingGeo,
    alignerRimGeo,
  } = useMemo(() => {
    let foundEnamel: THREE.BufferGeometry | null = null;
    let foundPulp: THREE.BufferGeometry | null = null;

    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.name.toLowerCase().includes("enamel")) foundEnamel = mesh.geometry;
        if (mesh.name.toLowerCase().includes("pulp")) foundPulp = mesh.geometry;
      }
    });

    const eGeo = foundEnamel ?? new THREE.SphereGeometry(0.9, 32, 32);
    const pGeo = foundPulp ?? new THREE.SphereGeometry(0.3, 20, 20);

    return {
      enamelGeo: eGeo,
      pulpGeo: pGeo,
      crownShellGeo: createCrownShellGeometry(eGeo, -0.05, 0.048),
      alignerShellGeo: createCrownShellGeometry(eGeo, 0.16, 0.105),
      tartarGeo: new THREE.DodecahedronGeometry(0.55, 1),
      spotGeo: new THREE.SphereGeometry(0.20, 28, 22),
      scanRingGeo: new THREE.TorusGeometry(1.16, 0.014, 16, 96),
      scanBandGeo: new THREE.CylinderGeometry(1.15, 1.15, 0.22, 64, 1, true),
      polishArcGeo: new THREE.TorusGeometry(0.92, 0.025, 14, 64, Math.PI * 0.55),
      glintRingGeo: new THREE.TorusGeometry(1.06, 0.014, 16, 80),
      alignerRimGeo: new THREE.TorusGeometry(0.96, 0.011, 14, 80),
    };
  }, [gltf.scene]);

  const enamelMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: COLORS.enamel,
        roughness: 0.2,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        ior: 1.52,
        envMapIntensity: 1.35,
        sheen: 0.22,
        sheenColor: new THREE.Color(COLORS.mint),
        sheenRoughness: 0.45,
      }),
    []
  );

  const pulpMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: COLORS.pulpRed,
        emissive: new THREE.Color(COLORS.pulpRed),
        emissiveIntensity: 0.35,
        roughness: 0.38,
        metalness: 0.02,
      }),
    []
  );

  const crownMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: COLORS.crownIvory,
        roughness: 0.14,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      }),
    []
  );

  const alignerMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: COLORS.mintBright,
        roughness: 0.06,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        ior: 1.49,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        envMapIntensity: 1.75,
        side: THREE.DoubleSide,
      }),
    []
  );

  const enamelBaseColor = useMemo(() => new THREE.Color(COLORS.enamel), []);
  const enamelGlassColor = useMemo(() => new THREE.Color(COLORS.enamelGlass), []);
  const pulpRedColor = useMemo(() => new THREE.Color(COLORS.pulpRed), []);
  const pulpCleanColor = useMemo(() => new THREE.Color(COLORS.pulpClean), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      crownShellGeo.dispose();
      alignerShellGeo.dispose();
      tartarGeo.dispose();
      spotGeo.dispose();
      scanRingGeo.dispose();
      scanBandGeo.dispose();
      polishArcGeo.dispose();
      glintRingGeo.dispose();
      alignerRimGeo.dispose();
      enamelMaterial.dispose();
      pulpMaterial.dispose();
      crownMaterial.dispose();
      alignerMaterial.dispose();
    };
  }, [
    crownShellGeo,
    alignerShellGeo,
    tartarGeo,
    spotGeo,
    scanRingGeo,
    scanBandGeo,
    polishArcGeo,
    glintRingGeo,
    alignerRimGeo,
    enamelMaterial,
    pulpMaterial,
    crownMaterial,
    alignerMaterial,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    // Smooth continuous damped progress [0..5]
    smoothedProgressRef.current = THREE.MathUtils.damp(
      smoothedProgressRef.current,
      progressRef.current,
      4.8,
      dt
    );
    const p = smoothedProgressRef.current;

    // Camera choreography
    sampleCameraPose(isMobile ? MOBILE_POSES : DESKTOP_POSES, p, camPosGoal, camTargetGoal);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, camPosGoal.x, 4.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camPosGoal.y, 4.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camPosGoal.z, 4.2, dt);
    currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, camTargetGoal.x, 4.5, dt);
    currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, camTargetGoal.y, 4.5, dt);
    currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, camTargetGoal.z, 4.5, dt);
    camera.lookAt(currentLookAt);

    // Weights
    const wLook = stepWeight(p, 0);
    const wClean = stepWeight(p, 1);
    const wFill = smoothRange(p, 1.65, 2.28);
    const wSave = stepWeight(p, 3);
    const wCleanCanal = smoothRange(p, 2.72, 3.28);
    const wCrownDrop = smoothRange(p, 3.45, 4.18);
    const wCrownSeat = smoothRange(p, 4.02, 4.26);
    const wAligner = smoothRange(p, 4.48, 5.0);

    // Subtle floating + gentle tooth rotation (settles upright at step 6)
    if (toothGroupRef.current) {
      const floatY = Math.sin(elapsed * 1.1) * 0.04;
      const idleYaw = Math.sin(elapsed * 0.35) * 0.08;
      const baseYaw = p * 0.22 + idleYaw;
      const alignTilt = (1 - wAligner) * 0.055;
      toothGroupRef.current.position.y = floatY;
      toothGroupRef.current.rotation.y = THREE.MathUtils.damp(
        toothGroupRef.current.rotation.y,
        baseYaw,
        4.2,
        dt
      );
      toothGroupRef.current.rotation.z = THREE.MathUtils.damp(
        toothGroupRef.current.rotation.z,
        alignTilt,
        4.5,
        dt
      );
    }

    // 1. LOOK — thin luminous scan ring sweeps vertically across the tooth
    if (scanGroupRef.current && scanRingMatRef.current && scanBandMatRef.current) {
      const sweep = Math.sin(elapsed * 1.65);
      scanGroupRef.current.position.y = -0.05 + sweep * 1.38;
      scanGroupRef.current.visible = wLook > 0.02;
      scanRingMatRef.current.opacity = wLook * 0.95;
      scanRingMatRef.current.emissiveIntensity = wLook * 1.9;
      scanBandMatRef.current.opacity = wLook * 0.14;
    }

    // 2. CLEAN — rough yellow tartar dissolves behind a moving polish highlight
    const cleanSweep = smoothRange(p, 0.6, 1.38);
    tartarRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const vanish = smoothRange(p, 0.62 + idx * 0.075, 0.92 + idx * 0.075);
      const show = p < 1.68 ? 1 - vanish : 0;
      const spec = TARTAR_SPECS[idx];
      mesh.visible = show > 0.01;
      mesh.scale.set(
        spec.scale[0] * show,
        spec.scale[1] * show,
        spec.scale[2] * show
      );
    });
    if (polishGroupRef.current && polishMatRef.current) {
      polishGroupRef.current.visible = wClean > 0.05;
      polishGroupRef.current.rotation.y = cleanSweep * Math.PI * 2.2 + elapsed * 1.2;
      polishGroupRef.current.position.y = -0.1 + Math.sin(elapsed * 2.4) * 0.22;
      polishMatRef.current.opacity = wClean * 0.85;
      polishMatRef.current.emissiveIntensity = wClean * 1.8;
    }

    // 3. FILL — small cavity dissolves while tooth-coloured filling rises and blends in
    if (cavityRef.current && fillingRef.current) {
      const showZone = p > 1.35 && p < 3.45;
      const cavityFactor = showZone ? Math.max(0, 1 - wFill * 1.6) : 0;
      const fillFactor = p >= 1.7 && p < 4.25 ? wFill : 0;

      cavityRef.current.visible = cavityFactor > 0.02;
      cavityRef.current.scale.set(
        Math.max(0.001, cavityFactor * 0.92),
        Math.max(0.001, cavityFactor * 0.34),
        Math.max(0.001, cavityFactor * 0.92)
      );

      fillingRef.current.visible = fillFactor > 0.01;
      fillingRef.current.position.y = MODEL_CENTER_Y + THREE.MathUtils.lerp(0.58, 0.97, wFill);
      fillingRef.current.scale.set(
        Math.max(0.001, fillFactor * 1.12),
        Math.max(0.001, fillFactor * 0.46),
        Math.max(0.001, fillFactor * 1.12)
      );
    }

    // 4. SAVE — enamel turns to glass, pulp & canals transition from red to clean white
    const enamelOpacity = THREE.MathUtils.lerp(1, 0.20, wSave);
    enamelMaterial.opacity = enamelOpacity;
    enamelMaterial.transparent = enamelOpacity < 0.99;
    enamelMaterial.depthWrite = enamelOpacity > 0.7;
    enamelMaterial.roughness = THREE.MathUtils.lerp(0.2, 0.05, wSave);
    enamelMaterial.color.lerpColors(enamelBaseColor, enamelGlassColor, wSave * 0.65);

    tempColor.lerpColors(pulpRedColor, pulpCleanColor, wCleanCanal);
    pulpMaterial.color.copy(tempColor);
    pulpMaterial.emissive.copy(tempColor);
    pulpMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.45, 1.1, wCleanCanal) * Math.max(wSave, 0.15);

    // 5. CROWN — crown cap descends, rotates, and seats with a crisp glint
    if (crownGroupRef.current) {
      const visible = wCrownDrop > 0.01;
      crownGroupRef.current.visible = visible;
      crownGroupRef.current.position.y = THREE.MathUtils.lerp(1.85, 0.0, wCrownDrop);
      crownGroupRef.current.rotation.y = THREE.MathUtils.lerp(Math.PI * 0.42, 0.0, wCrownDrop);
      crownMaterial.opacity = wCrownDrop * (p > 4.65 ? 0.92 : 1.0);
    }
    if (glintRingRef.current && glintMatRef.current) {
      const glintPeak = Math.sin(wCrownSeat * Math.PI);
      const activeGlint = glintPeak * (1 - smoothRange(p, 4.45, 4.75));
      glintRingRef.current.visible = activeGlint > 0.02;
      const gScale = THREE.MathUtils.lerp(0.92, 1.45, wCrownSeat);
      glintRingRef.current.scale.setScalar(gScale);
      glintMatRef.current.opacity = activeGlint * 0.95;
      glintMatRef.current.emissiveIntensity = activeGlint * 2.4;
    }

    // 6. ALIGN — clear refractive aligner slides smoothly onto the tooth
    if (alignerGroupRef.current && alignerEdgeMatRef.current) {
      alignerGroupRef.current.visible = wAligner > 0.02;
      alignerGroupRef.current.position.y = THREE.MathUtils.lerp(1.55, 0.0, wAligner);
      alignerMaterial.opacity = wAligner * 0.34;
      alignerEdgeMatRef.current.opacity = wAligner * 0.85;
      alignerEdgeMatRef.current.emissiveIntensity = wAligner * 1.4;
    }
  });

  return (
    <group ref={toothGroupRef}>
      {/* Model placed so its bounding box centers cleanly around y=0 */}
      <group position={[0, MODEL_CENTER_Y, 0]}>
        <mesh geometry={enamelGeo} material={enamelMaterial} castShadow receiveShadow />
        <mesh geometry={pulpGeo} material={pulpMaterial} />

        {/* Step 2: Rough yellow tartar patches around the collar */}
        {TARTAR_SPECS.map((spec, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              tartarRefs.current[idx] = el;
            }}
            geometry={tartarGeo}
            position={spec.pos}
            rotation={spec.rot}
            scale={spec.scale}
          >
            <meshStandardMaterial color={COLORS.tartar} roughness={0.92} metalness={0} />
          </mesh>
        ))}

        {/* Step 2: Moving polish highlight arc */}
        <group ref={polishGroupRef} visible={false}>
          <mesh geometry={polishArcGeo} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              ref={polishMatRef}
              color={COLORS.mintBright}
              emissive={COLORS.mintBright}
              emissiveIntensity={1.6}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Step 3: Cavity & rising tooth-coloured filling */}
        <mesh
          ref={cavityRef}
          geometry={spotGeo}
          position={[0.08, 0.94, 0.14]}
          scale={[1, 0.42, 1]}
          visible={false}
        >
          <meshStandardMaterial color={COLORS.cavity} roughness={0.86} metalness={0} />
        </mesh>

        {/* Step 5: Crown cap descending from exact upper tooth contour */}
        <group ref={crownGroupRef} visible={false}>
          <mesh geometry={crownShellGeo} material={crownMaterial} />
        </group>

        {/* Step 5: Seating glint ring */}
        <mesh
          ref={glintRingRef}
          geometry={glintRingGeo}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, -0.05, 0]}
          visible={false}
        >
          <meshStandardMaterial
            ref={glintMatRef}
            color="#FFFFFF"
            emissive={COLORS.mintBright}
            emissiveIntensity={2.0}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Step 6: Clear refractive aligner tray */}
        <group ref={alignerGroupRef} visible={false}>
          <mesh geometry={alignerShellGeo} material={alignerMaterial} />
          <mesh geometry={alignerRimGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
            <meshStandardMaterial
              ref={alignerEdgeMatRef}
              color={COLORS.mint}
              emissive={COLORS.mintBright}
              emissiveIntensity={1.2}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* Filling positioned relative to centered model group */}
      <mesh
        ref={fillingRef}
        geometry={spotGeo}
        position={[0.08, MODEL_CENTER_Y + 0.94, 0.14]}
        scale={[1.05, 0.40, 1.05]}
        visible={false}
      >
        <meshPhysicalMaterial
          color={COLORS.filling}
          roughness={0.18}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
        />
      </mesh>

      {/* Step 1: Thin luminous scanning ring */}
      <group ref={scanGroupRef} position={[0, 0, 0]}>
        <mesh geometry={scanRingGeo} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            ref={scanRingMatRef}
            color={COLORS.mintBright}
            emissive={COLORS.mintBright}
            emissiveIntensity={1.8}
            transparent
            opacity={0.9}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={scanBandGeo}>
          <meshBasicMaterial
            ref={scanBandMatRef}
            color={COLORS.mint}
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

export interface ToothJourneySceneProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  onContextLost: () => void;
}

export function ToothJourneyScene({
  progressRef,
  isMobile,
  onContextLost,
}: ToothJourneySceneProps) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: isMobile ? [-0.5, 0.25, 6.35] : [-0.8, 0.25, 6.65], fov: 34 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: isMobile ? "default" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost();
        });
      }}
      role="img"
      aria-label="Interactive 3D molar tooth demonstrating check-up, scaling, filling, root canal, crown, and aligner care"
      className="h-full w-full"
    >
      {/* Studio Environment built from drei Lightformers */}
      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        {/* Soft warm-ivory key panel */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFBF2"
          position={[5, 4, 5]}
          scale={[6, 5, 1]}
          target={[0, 0, 0]}
        />
        {/* Strong rear rim strip (left) */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#D8F3EA"
          position={[-5.5, 2.5, -5]}
          scale={[3, 8, 1]}
          target={[0, 0, 0]}
        />
        {/* Secondary rear rim strip (right) */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#F7F4EC"
          position={[5, 1, -5.5]}
          scale={[2.5, 7, 1]}
          target={[0, 0, 0]}
        />
        {/* Gentle cool fill */}
        <Lightformer
          form="circle"
          intensity={1.1}
          color="#BFE2D5"
          position={[-5, -1, 4]}
          scale={5}
          target={[0, 0, 0]}
        />
        {/* Overhead soft strip for glossy occlusal sheen */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#FFFFFF"
          position={[0, 7, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
      </Environment>

      {/* Subtle direct lights for crisp specular falloff */}
      <ambientLight intensity={0.22} color="#FAF8F3" />
      <directionalLight position={[4.5, 5.5, 4.5]} intensity={1.15} color="#FFFBF0" />
      <directionalLight position={[-4.5, 2.5, -4]} intensity={1.35} color={COLORS.mint} />

      <Suspense fallback={null}>
        <ToothRig progressRef={progressRef} isMobile={isMobile} />
      </Suspense>

      <ContactShadows
        position={[0, -1.78, 0]}
        opacity={0.55}
        scale={6.2}
        blur={2.4}
        far={3.6}
        color="#021212"
      />

      {!isMobile ? (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.36} />
        </EffectComposer>
      ) : null}
    </Canvas>
  );
}
