'use client';
import DashboardLayout from '@/components/ui/DashboardLayout';
import { ContactShadows, Environment, Html, OrbitControls, Sky, useCursor } from '@react-three/drei';
import { Canvas, extend, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Water } from 'three-stdlib';

extend({ Water });

// ----------------------------------------------------------------------
// DATA DIAGNOSTIK DINAMIS
// ----------------------------------------------------------------------
const systemData: Record<string, any> = {
  OVERVIEW: { title: "Vessel Overview", stats: [{ label: "System Status", value: "ALL NOMINAL", color: "text-emerald-400" }, { label: "Overall Integrity", value: "98.5%", color: "text-emerald-400" }, { label: "Total Cargo Load", value: "82,500 MT", color: "text-cyan-400" }, ] },
  HULL: { title: "Hull & Bow System", stats: [{ label: "Structural Stress", value: "LOW (12%)", color: "text-emerald-400" }, { label: "Biofouling Level", value: "MINIMAL", color: "text-emerald-400" }, { label: "Current Draft", value: "14.5 Meters", color: "text-cyan-400" }, ] },
  ENGINE: { title: "Engine & Exhaust", stats: [{ label: "Core Temperature", value: "84°C", color: "text-amber-400" }, { label: "Engine Speed", value: "85 RPM", color: "text-cyan-400" }, { label: "Emissions Output", value: "WITHIN LIMITS", color: "text-emerald-400" }, ] },
  BRIDGE: { title: "Command Center", stats: [{ label: "Auto-Pilot", value: "ENGAGED", color: "text-cyan-400" }, { label: "Radar Array", value: "ACTIVE SCAN", color: "text-emerald-400" }, { label: "Sat-Comms", value: "CONNECTED", color: "text-emerald-400" }, ] },
  CARGO: { title: "Cargo Holds", stats: [{ label: "Storage Capacity", value: "88% FULL", color: "text-amber-400" }, { label: "Internal Temp", value: "AMBIENT", color: "text-emerald-400" }, { label: "Locking Mechs", value: "SECURED", color: "text-emerald-400" }, ] }
};

// ----------------------------------------------------------------------
// KOMPONEN 3D INTERAKTIF
// ----------------------------------------------------------------------
function Loader() {
  return (
    <Html center>
      <div className="text-cyan-400 font-mono text-sm whitespace-nowrap animate-pulse border border-cyan-800 bg-cyan-950/50 px-4 py-2 rounded z-50 shadow-[0_0_15px_rgba(8,145,178,0.5)]">
        INITIALIZING DIGITAL TWIN SIMULATION...
      </div>
    </Html>
  );
}

function SolidColoredMesh({ geometry, position, rotation, color, partName, onPartClick, scale = [1, 1, 1] }: { geometry: THREE.BufferGeometry, position: [number, number, number], rotation?: [number, number, number], color: string, partName?: string, onPartClick?: (name: string) => void, scale?: [number, number, number] }) {
  const [hovered, setHovered] = useState(false);
  useCursor(!!partName && hovered);

  const materials = useMemo(() => {
    return {
      solid: new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: partName && hovered ? 0.6 : 0.2,
        transparent: true,
        opacity: 0.95, 
        depthWrite: true, 
      }),
      wireframe: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#ffffff",
        emissiveIntensity: 0.4,
        wireframe: true,
        transparent: true,
        opacity: 0.2,
      })
    };
  }, [color, hovered, partName]);

  return (
    <group 
       position={position} 
       rotation={rotation}
       scale={scale}
       onPointerOver={(e) => { e.stopPropagation(); partName && setHovered(true); }}
       onPointerOut={(e) => { partName && setHovered(false); }}
       onClick={(e) => { e.stopPropagation(); partName && onPartClick && onPartClick(partName); }}
    >
      <mesh material={materials.solid} geometry={geometry} />
      <mesh material={materials.wireframe} geometry={geometry} scale={[1.001, 1.001, 1.001]} />
    </group>
  );
}

// 🌊 KEMBALINYA LAUTAN DIGITAL
function OceanSurface() {
   const ref = useRef<any>();
   const waterNormals = useLoader(THREE.TextureLoader, '/textures/waternormals.jpg');
   
   useEffect(() => { waterNormals.wrapS = waterNormals.wrapT = THREE.RepeatWrapping; }, [waterNormals]);

   const waterOptions = useMemo(() => ({
      textureWidth: 512, textureHeight: 512, waterNormals: waterNormals,
      sunDirection: new THREE.Vector3(1, 1, 1).normalize(), sunColor: 0xffffff,
      waterColor: 0x001e0f, distortionScale: 3.7, fog: false,
   }), [waterNormals]);

   useFrame((state, delta) => {
      if (ref.current) ref.current.material.uniforms[ 'time' ].value += delta * 0.5;
   });

   return (
      <water 
         ref={ref} 
         args={[new THREE.PlaneGeometry(1000, 1000), waterOptions]} 
         rotation={[-Math.PI / 2, 0, 0]} 
         position={[0, 0, 0]} 
      />
   );
}

function CargoHologramBlock({ position, onPartClick }: { position: [number, number, number], onPartClick: (name: string) => void }) {
  const cargoGeometry = useMemo(() => new THREE.BoxGeometry(1.5, 1, 2.5), []);
  return <SolidColoredMesh geometry={cargoGeometry} position={position} color="#10b981" partName="CARGO" onPartClick={onPartClick} />;
}

function SuperstructureModule({ position, onPartClick }: { position: [number, number, number], onPartClick: (name: string) => void }) {
   const bridgeGeometry = useMemo(() => new THREE.BoxGeometry(2, 1.5, 3), []);
   const chimneyGeometry = useMemo(() => new THREE.CylinderGeometry(0.3, 0.3, 1, 16), []);

   return (
      <group position={position}>
         <SolidColoredMesh geometry={bridgeGeometry} position={[0, 0, 0]} color="#a855f7" partName="BRIDGE" onPartClick={onPartClick} />
         <SolidColoredMesh geometry={chimneyGeometry} position={[-0.8, 1, 0]} color="#f43f5e" partName="ENGINE" onPartClick={onPartClick} />
      </group>
   );
}

// 🎯 PERBAIKAN FINAL HIDUNG KAPAL (Sempurna, Menyatu, Tanpa Miring)
function BowModule({ position, onPartClick }: { position: [number, number, number], onPartClick: (name: string) => void }) {
   const cutOvalGeometry = useMemo(() => {
      return new THREE.CylinderGeometry(1.5, 1.5, 1.5, 32, 1, false, 0, Math.PI);
   }, []);

   return (
      <group position={position}>
         <SolidColoredMesh 
            geometry={cutOvalGeometry} 
            // 🎯 ROTASI DIRESET: 0 semua. Biarkan setengah silinder berdiri tegak.
            rotation={[0, 0, 0]} 
            // 🎯 POSISI LOKAL DIRESET: Menempel persis di titik 0 modul ini
            position={[0, 0, 0]} 
            color="#0d9488" 
            partName="HULL" 
            onPartClick={onPartClick} 
         />
      </group>
   );
}

function HologramShip({ groupRef, onPartClick }: { groupRef: React.RefObject<THREE.Group>, onPartClick: (name: string) => void }) {
  const hullGeometry = useMemo(() => new THREE.BoxGeometry(16, 1.5, 3), []);

  return (
    <group ref={groupRef}>
      {/* 1. HULL */}
      <SolidColoredMesh geometry={hullGeometry} position={[0, 0, 0]} color="#0ea5e9" partName="HULL" onPartClick={onPartClick} />
      
      {/* 2. BOW SECTION - Menempel presisi di ujung lambung */}
      <BowModule position={[8, 0, 0]} onPartClick={onPartClick} />
      
      {/* 3. SUPERSTRUCTURE */}
      <SuperstructureModule position={[-6, 1.5, 0]} onPartClick={onPartClick} />
      
      {/* 4. CARGO BLOCKS (Ditambah jadi 7 blok agar sesuai panjang lambung baru) */}
      {[...Array(7)].map((_, i) => (
         <CargoHologramBlock key={i} position={[-3 + (i * 1.6), 1.25, 0]} onPartClick={onPartClick} />
      ))}
    </group>
  );
}

// Komponen Pengendali Animasi Kapal Prosedural & Latar Belakang
function SceneControls({ onPartClick }: { onPartClick: (name: string) => void }) {
  const shipRef = useRef<THREE.Group>(null);
  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(1000 * 3);
    for (let i = 0; i < 3000; i++) positions[i] = (Math.random() - 0.5) * 40;
    return positions;
  }, []);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (shipRef.current) {
      shipRef.current.position.y = -0.1 + Math.sin(time * 0.4) * 0.08;
      shipRef.current.rotation.x = Math.sin(time * 1.2) * 0.006;
      shipRef.current.rotation.z = Math.cos(time * 1.0) * 0.004;
    }
  });

  return (
    <group onClick={() => onPartClick('OVERVIEW')}> 
      <fog attach="fog" args={['#001e0f', 50, 200]} />
      <ambientLight intensity={1.0} color="#bfefff" />
      <directionalLight position={[10, 10, 5]} intensity={2.5} color="#ffffff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={1000} array={particlesPosition} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color="#38bdf8" transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={true} />
      </points>

      <Suspense fallback={<Loader />}>
         <OceanSurface />
         <Sky sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={0.2} mieCoefficient={0.005} mieDirectionalG={0.8} />
         <HologramShip groupRef={shipRef} onPartClick={onPartClick} />
         <ContactShadows position={[0, -0.05, 0]} opacity={0.6} scale={30} blur={2} far={2} color="#000000" />
         <Environment preset="city" />
      </Suspense>
    </group>
  );
}

export default function Fleet3DPage() {
  const [activeSystem, setActiveSystem] = useState<string>('OVERVIEW');
  const currentData = systemData[activeSystem] || systemData['OVERVIEW'];

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col gap-4 relative z-10 h-full pb-4 overflow-hidden">
        
        {/* HEADER */}
        <div className="glass-panel p-6 flex flex-col md:flex-row justify-between items-end gap-4 shrink-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20"/><path d="M20 12v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"/><path d="M9 12v-3a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v3"/></svg>
              Fleet 3D Inspection
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">Holographic Digital Twin in Environment</p>
          </div>
          <div className="flex gap-4">
             <div className="text-right border-r border-slate-700 pr-4">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Vessel Type</div>
                <div className="text-cyan-400 font-bold text-sm font-mono">VLCC CLASS</div>
             </div>
             <div className="text-right">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Status</div>
                <div className="text-emerald-400 font-bold text-sm font-mono flex items-center gap-1 justify-end">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE
                </div>
             </div>
          </div>
        </div>

        {/* 3D CANVAS AREA */}
        <div className="flex-1 relative overflow-hidden rounded-xl border border-slate-800/50 flex flex-col bg-black">
           
           {/* UI: Vessel Diagnostics */}
           <div className="absolute top-4 left-4 z-20 transition-all duration-300 pointer-events-auto">
              <div className="bg-[#0a0f1c]/90 border border-slate-700 p-4 rounded-lg backdrop-blur-md shadow-[0_0_30px_rgba(0,0,0,0.5)] min-w-[220px]">
                 <div className="flex justify-between items-center mb-3 border-b border-slate-700 pb-2">
                    <h3 className="text-xs font-bold tracking-widest uppercase text-white font-mono">{currentData.title}</h3>
                    {activeSystem !== 'OVERVIEW' && (
                       <span className="flex h-2 w-2 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span></span>
                    )}
                 </div>
                 <div className="space-y-2.5">
                    {currentData.stats.map((stat: any, idx: number) => (
                       <div key={idx} className="flex justify-between gap-6 items-center">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider">{stat.label}</span>
                          <span className={`text-[11px] font-mono font-bold ${stat.color}`}>{stat.value}</span>
                       </div>
                    ))}
                 </div>
                 {activeSystem !== 'OVERVIEW' && (
                    <div className="mt-3 pt-2 border-t border-slate-800 text-right">
                       <button onClick={() => setActiveSystem('OVERVIEW')} className="text-[9px] text-slate-500 hover:text-cyan-400 font-mono tracking-widest uppercase transition-colors">Reset View ✕</button>
                    </div>
                 )}
              </div>
           </div>

           {/* UI: Vessel Section Legends */}
           <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
              <div className="bg-[#0a0f1c]/80 border border-slate-700/50 p-3 rounded-lg backdrop-blur-sm shadow-2xl max-w-xs">
                 <h3 className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mb-2 border-b border-slate-800/50 pb-1">System Legends</h3>
                 <div className="space-y-2 mt-2.5">
                    <LegendItem color="#0ea5e9" label="HULL (INSPECTABLE)" />
                    <LegendItem color="#0d9488" label="BOW SECTION (INSPECTABLE)" />
                    <LegendItem color="#a855f7" label="BRIDGE (INSPECTABLE)" />
                    <LegendItem color="#f43f5e" label="ENGINE (INSPECTABLE)" />
                    <LegendItem color="#10b981" label="CARGO (INSPECTABLE)" />
                 </div>
              </div>
           </div>

           <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
              <div className="text-[9px] text-slate-500 font-mono tracking-widest bg-[#0a0f1c]/70 px-3 py-1.5 rounded border border-slate-800/50">
                 Hover: Highlight | Click: Inspect System | Camera: Orbit
              </div>
           </div>

           {/* THREE.JS SCENE */}
           <div className="absolute inset-0 w-full h-full">
              <Canvas camera={{ position: [18, 12, 24], fov: 40 }} shadows>
                 <color attach="background" args={['#00050a']} />
                 <SceneControls onPartClick={setActiveSystem} />
                 <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} autoRotate={false} maxPolarAngle={Math.PI / 2 - 0.1} />
              </Canvas>
           </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-2.5">
       <div style={{ backgroundColor: color }} className="w-3 h-3 rounded-sm shrink-0 shadow-[0_0_8px_rgba(255,255,255,0.1)]"></div>
       <span className="text-[10px] text-slate-300 font-mono leading-tight">{label}</span>
    </div>
  );
}