import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Html,
  Line,
  OrbitControls,
  Stars,
  useTexture,
} from '@react-three/drei';
import * as THREE from 'three';

// ==================================================
// TYPES AND ORBITAL OBJECT DATA
// ==================================================

type SpaceObject = {
  id: number;
  name: string;
  type: 'Satellite' | 'Debris';
  orbit: number;
  speed: number;
  inclination: number;
  color: string;
};

const orbitalObjects: SpaceObject[] = [
  { id: 1, name: 'ISS', type: 'Satellite', orbit: 1.65, speed: 0.45, inclination: 0.15, color: '#36d8ff' },
  { id: 2, name: 'Hubble', type: 'Satellite', orbit: 2.05, speed: 0.32, inclination: 0.4, color: '#36d8ff' },
  { id: 3, name: 'Debris-01', type: 'Debris', orbit: 1.85, speed: 0.55, inclination: 0.7, color: '#ff795f' },
  { id: 4, name: 'Debris-02', type: 'Debris', orbit: 2.35, speed: 0.22, inclination: 0.9, color: '#ff795f' },
  { id: 5, name: 'GPS-III', type: 'Satellite', orbit: 2.65, speed: 0.18, inclination: 0.25, color: '#36d8ff' },
  { id: 6, name: 'Debris-03', type: 'Debris', orbit: 2.15, speed: 0.38, inclination: 1.1, color: '#ff795f' },
  { id: 7, name: 'NOAA-20', type: 'Satellite', orbit: 2.9, speed: 0.14, inclination: 0.55, color: '#36d8ff' },
];

// NASA Blue Marble texture assets
const EARTH_TEXTURE =
  'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x5400x2700.jpg';

const CLOUD_TEXTURE =
  'https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.jpg';

// ==================================================
// REALISTIC EARTH
// ==================================================

function Earth() {
  const earthRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);

  const [dayMap, cloudMap] = useTexture([
    EARTH_TEXTURE,
    CLOUD_TEXTURE,
  ]);

  dayMap.colorSpace = THREE.SRGBColorSpace;

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.035;
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.042;
    }
  });

  return (
    <group ref={earthRef}>
      {/* Earth surface */}
      <mesh>
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial
          map={dayMap}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Cloud layer */}
      <mesh ref={cloudsRef} scale={1.012}>
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial
          color="#ffffff"
          alphaMap={cloudMap}
          transparent
          opacity={0.48}
          depthWrite={false}
          roughness={1}
        />
      </mesh>

      {/* Outer atmosphere */}
      <mesh scale={1.065}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial
          color="#269cff"
          side={THREE.BackSide}
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Thin atmospheric edge */}
      <mesh scale={1.025}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial
          color="#73caff"
          side={THREE.BackSide}
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ==================================================
// PROCEDURAL DEBRIS GEOMETRY
// ==================================================

function createDebrisGeometry(id: number) {
  let geometry: THREE.BufferGeometry;

  switch (id % 3) {
    case 0:
      geometry = new THREE.IcosahedronGeometry(1, 1);
      break;
    case 1:
      geometry = new THREE.OctahedronGeometry(1, 1);
      break;
    default:
      geometry = new THREE.DodecahedronGeometry(1, 0);
  }

  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);

    const variation =
      0.72 +
      Math.abs(
        Math.sin(x * 13 + id * 2.7) *
        Math.cos(y * 11 + id * 1.9) *
        Math.sin(z * 9 + id * 3.1)
      ) * 0.58;

    positions.setXYZ(
      i,
      x * variation,
      y * variation,
      z * variation
    );
  }

  geometry.computeVertexNormals();

  return geometry;
}

// ==================================================
// REALISTIC SPACE DEBRIS MODEL
// ==================================================

function DebrisModel({ item }: { item: SpaceObject }) {
  const debrisRef = useRef<THREE.Group>(null);
  const fragmentRef = useRef<THREE.Group>(null);
  const panelRef = useRef<THREE.Group>(null);

  const geometry = useMemo(
    () => createDebrisGeometry(item.id),
    [item.id]
  );

  const sizes: [number, number, number][] = [
    [0.085, 0.055, 0.07],
    [0.06, 0.09, 0.045],
    [0.095, 0.045, 0.06],
    [0.075, 0.065, 0.09],
  ];

  const size = sizes[item.id % sizes.length];

  useFrame((_, delta) => {
    if (debrisRef.current) {
      debrisRef.current.rotation.x += delta * 0.55;
      debrisRef.current.rotation.y += delta * 0.8;
      debrisRef.current.rotation.z += delta * 0.35;
    }

    if (fragmentRef.current) {
      fragmentRef.current.rotation.x += delta * 1.2;
      fragmentRef.current.rotation.z += delta * 0.8;
    }

    if (panelRef.current) {
      panelRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <group
      ref={debrisRef}
      scale={size}
    >
      {/* Main broken metal body */}
      <mesh
        geometry={geometry}
        rotation={[0.4, 0.7, 0.2]}
        castShadow
      >
        <meshStandardMaterial
          color="#77766f"
          metalness={0.92}
          roughness={0.38}
          flatShading
        />
      </mesh>

      {/* Secondary fragments */}
      <group ref={fragmentRef}>
        <mesh
          position={[0.65, 0.4, 0.35]}
          rotation={[0.5, 0.7, 0.2]}
          scale={[0.38, 0.25, 0.3]}
          castShadow
        >
          <tetrahedronGeometry args={[0.65, 0]} />
          <meshStandardMaterial
            color="#aaa394"
            metalness={0.9}
            roughness={0.42}
            flatShading
          />
        </mesh>

        <mesh
          position={[-0.55, -0.4, 0.45]}
          rotation={[0.8, 0.3, 0.5]}
          scale={[0.25, 0.42, 0.2]}
          castShadow
        >
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color="#555c63"
            metalness={0.95}
            roughness={0.32}
            flatShading
          />
        </mesh>
      </group>

      {/* Torn solar panel pieces */}
      <group ref={panelRef}>
        <mesh
          position={[0.8, 0, 0]}
          rotation={[0.2, 0.3, 0.35]}
          scale={[0.85, 0.07, 0.42]}
          castShadow
        >
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial
            color="#244d70"
            metalness={0.82}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh
          position={[-0.8, 0.2, -0.1]}
          rotation={[0.5, 0.2, -0.45]}
          scale={[0.55, 0.06, 0.3]}
          castShadow
        >
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial
            color="#b3a88e"
            metalness={0.85}
            roughness={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Broken metal rod */}
      <mesh
        position={[0, 0.8, -0.25]}
        rotation={[0.7, 0.2, 1.1]}
      >
        <cylinderGeometry args={[0.025, 0.04, 1.3, 6]} />
        <meshStandardMaterial
          color="#a8a8a1"
          metalness={0.95}
          roughness={0.3}
        />
      </mesh>

      {/* Subtle hazard halo */}
      <mesh scale={1.6}>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshBasicMaterial
          color="#ff593d"
          transparent
          opacity={0.055}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ==================================================
// SATELLITE MODEL
// ==================================================

function SatelliteModel({ item }: { item: SpaceObject }) {
  const satelliteRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (satelliteRef.current) {
      satelliteRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={satelliteRef}>
      {/* Satellite body */}
      <mesh>
        <boxGeometry args={[0.13, 0.12, 0.16]} />
        <meshStandardMaterial
          color="#c7d2dc"
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>

      {/* Left solar panel */}
      <mesh position={[-0.2, 0, 0]}>
        <boxGeometry args={[0.22, 0.015, 0.13]} />
        <meshStandardMaterial
          color="#1766a5"
          metalness={0.65}
          roughness={0.3}
          emissive="#07345e"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Right solar panel */}
      <mesh position={[0.2, 0, 0]}>
        <boxGeometry args={[0.22, 0.015, 0.13]} />
        <meshStandardMaterial
          color="#1766a5"
          metalness={0.65}
          roughness={0.3}
          emissive="#07345e"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Antenna */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.12, 8]} />
        <meshStandardMaterial
          color="#d9e4ed"
          metalness={0.8}
        />
      </mesh>

      <pointLight
        color={item.color}
        intensity={0.35}
        distance={0.35}
      />
    </group>
  );
}

// ==================================================
// ORBITAL PATH
// ==================================================

function OrbitalPath({ item }: { item: SpaceObject }) {
  const points = useMemo(() => {
    const curve = new THREE.EllipseCurve(
      0,
      0,
      item.orbit,
      item.orbit * 0.62,
      0,
      Math.PI * 2,
      false,
      0
    );

    return curve.getPoints(160).map(
      (point) => new THREE.Vector3(point.x, 0, point.y)
    );
  }, [item.orbit]);

  return (
    <group rotation={[item.inclination, 0, 0]}>
      <Line
        points={points}
        color={item.color}
        transparent
        opacity={item.type === 'Debris' ? 0.48 : 0.32}
        lineWidth={1}
      />
    </group>
  );
}

// ==================================================
// MOVING SPACE OBJECT
// ==================================================

function MovingObject({
  item,
  onSelect,
}: {
  item: SpaceObject;
  onSelect: (item: SpaceObject) => void;
}) {
  const objectRef = useRef<THREE.Group>(null);
  const [showLabel, setShowLabel] = useState(false);

  const initialAngle = useMemo(
    () => (item.id * 1.7) % (Math.PI * 2),
    [item.id]
  );

  useFrame(({ clock }) => {
    if (!objectRef.current) return;

    const angle =
      initialAngle + clock.elapsedTime * item.speed * 0.22;

    objectRef.current.position.set(
      Math.cos(angle) * item.orbit,
      0,
      Math.sin(angle) * item.orbit * 0.62
    );
  });

  return (
    <group rotation={[item.inclination, 0, 0]}>
      <group ref={objectRef}>
        {item.type === 'Debris' ? (
          <DebrisModel item={item} />
        ) : (
          <SatelliteModel item={item} />
        )}

        {/* Clickable area */}
        <mesh
          onClick={(event) => {
            event.stopPropagation();
            onSelect(item);
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
            setShowLabel(true);
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            setShowLabel(false);
          }}
        >
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {showLabel && (
          <Html distanceFactor={8}>
            <div className="orbit-hover-label">
              {item.name}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

// ==================================================
// MAIN THREE.JS SCENE
// ==================================================

function Scene({
  onSelect,
  compact = false,
}: {
  onSelect: (item: SpaceObject) => void;
  compact?: boolean;
}) {
  return (
    <>
      <color attach="background" args={['#030914']} />

      <ambientLight intensity={0.32} />

      <directionalLight
        position={[5, 3, 5]}
        intensity={2.4}
        color="#fff2dc"
      />

      <pointLight
        position={[-4, -2, -4]}
        color="#168cff"
        intensity={0.65}
      />

      <Stars
        radius={70}
        depth={45}
        count={2500}
        factor={3}
        fade
        speed={0.35}
      />

      <Suspense fallback={null}>
        <Earth />
      </Suspense>

      {orbitalObjects.map((item) => (
        <group key={item.id}>
          <OrbitalPath item={item} />
          <MovingObject
            item={item}
            onSelect={onSelect}
          />
        </group>
      ))}

      <OrbitControls
        enablePan
        enableZoom={!compact}
        enableRotate
        minDistance={2.5}
        maxDistance={9}
        autoRotate
        autoRotateSpeed={0.35}
      />
    </>
  );
}

// ==================================================
// ORBITGUARD ORBITAL MAP
// ==================================================

export default function OrbitScene({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] =
    useState<SpaceObject | null>(null);

  return (
    <div className="orbit-scene-wrapper">
      {!compact && (
        <div className="orbit-scene-header">
          <div>
            <div className="panel-kicker">
              3D SPACE ENVIRONMENT
            </div>

            <h2>Earth Orbit Monitor</h2>

            <p>
              Explore simulated satellites and orbital debris in three dimensions.
            </p>
          </div>

          <span className="orbit-live">
            <i />
            SIMULATION ACTIVE
          </span>
        </div>
      )}

      <div className={compact ? 'orbit-canvas orbit-canvas-compact' : 'orbit-canvas'}>
        <Canvas
          camera={{ position: [0, 3.4, 6.5], fov: 45 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <Scene onSelect={setSelected} compact={compact} />
        </Canvas>

        {selected && (
          <div className="orbit-object-panel">
            <button
              className="orbit-close"
              onClick={() => setSelected(null)}
              aria-label="Close object details"
            >
              ×
            </button>

            <div className="panel-kicker">
              SELECTED OBJECT
            </div>

            <h3>{selected.name}</h3>

            <p>
              Type: <strong>{selected.type}</strong>
            </p>

            <p>
              Simulated orbit radius:{' '}
              <strong>{selected.orbit.toFixed(2)}</strong>
            </p>

            <p>
              Orbital speed factor:{' '}
              <strong>{selected.speed}</strong>
            </p>

            <span
              className={`orbit-object-type ${selected.type.toLowerCase()}`}
            >
              {selected.type === 'Debris'
                ? 'POTENTIAL HAZARD'
                : 'TRACKED SATELLITE'}
            </span>
          </div>
        )}

        <div className="orbit-view-label">
          <span /> EARTH / ORBITAL VIEW
        </div>
      </div>

      {!compact && (
        <>
          <div className="orbit-legend">
            <span>
              <i className="satellite-dot" /> Satellites
            </span>

            <span>
              <i className="debris-dot" /> Orbital debris
            </span>

            <span>
              <i className="earth-dot" /> Earth
            </span>
          </div>

          <p className="orbit-instructions">
            Drag to rotate · Scroll to zoom · Click an object for details
          </p>

          <div className="orbit-disclaimer">
            <strong>SIMULATION DATA:</strong> Object positions and
            movement are illustrative, not live satellite tracking
            or real orbital predictions.
          </div>
        </>
      )}
    </div>
  );
}