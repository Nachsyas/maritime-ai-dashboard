'use client';
import { ContactShadows, Environment, Grid, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

// 1. Komponen Kapal Utama
function HolographicTanker({ scale }: { scale: number }) {
  const shipRef = useRef<THREE.Group>(null);
  const engineRef = useRef<THREE.Mesh>(null);
  const radarRef = useRef<THREE.Mesh>(null);

  const targetScale = useMemo(() => new THREE.Vector3(scale, scale, scale), [scale]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    if (shipRef.current) {
      shipRef.current.scale.lerp(targetScale, 0.05);

      shipRef.current.rotation.z = Math.sin(t * 1.5) * 0.03; 
      shipRef.current.rotation.x = Math.cos(t * 1.0) * 0.02; 
      shipRef.current.position.y = Math.sin(t * 2.0) * 0.04; 
    }

    if (radarRef.current) {
      radarRef.current.rotation.y += 0.05; 
    }

    if (engineRef.current) {
      const s = 1 + Math.sin(t * 20) * 0.15; 
      engineRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group ref={shipRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.5, 0.6, 1.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.8} opacity={0.9} transparent />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.51, 0.61, 1.21]} />
        <meshBasicMaterial color="#06b6d4" wireframe={true} transparent opacity={0.3} />
      </mesh>
      <mesh position={[1.6, 0.6, 0]}>
        <boxGeometry args={[0.8, 0.8, 1.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.9} />
      </mesh>
      <mesh position={[1.21, 0.7, 0]}>
        <boxGeometry args={[0.05, 0.2, 0.8]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[-0.5, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 2.5, 16]} />
        <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={2} />
      </mesh>
      <mesh ref={engineRef} position={[2.3, -0.1, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.6} />
      </mesh>
      <mesh ref={radarRef} position={[1.6, 1.1, 0]}>
        <boxGeometry args={[0.4, 0.05, 0.05]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
    </group>
  );
}

// 2. Efek Lautan Siber Berjalan
function AnimatedOcean() {
  const gridRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.position.x = (state.clock.elapsedTime * 2) % 2;
    }
  });
  return (
    <group ref={gridRef}>
      <Grid 
        position={[-5, -1.5, 0]} 
        args={[40, 40]} 
        cellSize={0.5} 
        cellThickness={1} 
        cellColor="#0891b2" 
        sectionSize={2} 
        sectionThickness={1.5} 
        sectionColor="#0ea5e9" 
        fadeDistance={15} 
        fadeStrength={1} 
      />
    </group>
  );
}

// 3. Komponen Utama
export default function VesselModel({ shipClass = 'VLCC' }: { shipClass?: string }) {
  
  const classLower = (shipClass || '').toLowerCase();
  
  // LOGIKA SKALA KAPAL (Diperbarui untuk Armada PIS)
  let targetScale = 1.0; 
  
  if (classLower.includes('suezmax')) {
    targetScale = 0.85; 
  } else if (classLower.includes('gas')) {
    targetScale = 0.90; 
  } else if (classLower.includes('mr tanker')) {
    targetScale = 0.65; 
  } else if (classLower.includes('coastal') || classLower.includes('spob')) {
    targetScale = 0.40; 
  }

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-gradient-to-b from-[#0a0f1c] to-[#040812]">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
        <ActivityIndicator />
        <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase">Live Telemetry 3D</span>
      </div>
      
      <div className="absolute bottom-4 right-4 z-10 text-right pointer-events-none">
        <span className="block text-[10px] text-slate-300 font-mono tracking-widest uppercase mb-1 bg-black/50 px-2 py-1 rounded border border-slate-700">
          Class: <span className="text-cyan-400 font-bold">{shipClass}</span>
        </span>
        <span className="block text-[10px] text-emerald-500 font-mono tracking-widest uppercase animate-pulse">
          Engines: FULL AHEAD
        </span>
      </div>

      <Canvas camera={{ position: [2, 3, 6], fov: 45 }} frameloop="always">
        <color attach="background" args={['#040812']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#06b6d4" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#a855f7" />
        <Environment preset="city" />

        <HolographicTanker scale={targetScale} />
        <ContactShadows position={[0, -1.5, 0]} opacity={0.6} scale={10} blur={2} far={4} color="#06b6d4" />
        <AnimatedOcean />

        <OrbitControls 
          enablePan={false} 
          minDistance={3} 
          maxDistance={12} 
          maxPolarAngle={Math.PI / 2 - 0.05} 
          autoRotate={true}
          autoRotateSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}

function ActivityIndicator() {
  return (
    <div className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
    </div>
  );
}