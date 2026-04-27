'use client';
import { useState } from 'react';

interface SimulationPanelProps {
  onSimulate: (data: any) => void;
  isLoading: boolean;
  onRouteSelect: (route: string) => void;
  onClassSelect: (shipClass: string) => void;
}

export default function SimulationPanel({ onSimulate, isLoading, onRouteSelect, onClassSelect }: SimulationPanelProps) {
  const [vesselClass, setVesselClass] = useState('VLCC');
  
  // 🎯 DEFAULT ROUTE DIUBAH KE RUTE PIS
  const [tradeRoute, setTradeRoute] = useState('Middle East -> Cilacap (IDN)');
  const [targetSpeed, setTargetSpeed] = useState<number>(14.0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSimulate({
      vessel_class: vesselClass,
      ship_type: vesselClass,
      trade_route: tradeRoute,
      route: tradeRoute,
      target_speed: targetSpeed,
      speed: targetSpeed
    });
  };

  return (
    <div className="w-full h-full p-6 flex flex-col bg-[#0a0f1c]/50 rounded-xl">
      <h3 className="text-sm font-semibold tracking-widest uppercase text-cyan-400 mb-6 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
        </svg>
        Voyage Parameters
      </h3>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-6">
        
        {/* DROPDOWN KELAS KAPAL */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Vessel Class (PIS Fleet)</label>
          <select 
            value={vesselClass} 
            onChange={(e) => {
              const val = e.target.value;
              setVesselClass(val);
              onClassSelect(val); 
            }} 
            className="w-full bg-[#040812] border border-slate-700 rounded-md p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
          >
            <option value="VLCC">VLCC (Very Large Crude Carrier)</option>
            <option value="Suezmax">Suezmax Class</option>
            <option value="Gas Carrier">Gas Carrier (VLGC)</option>
            <option value="MR Tanker">MR Tanker (Product Carrier)</option>
            <option value="Coastal">Coastal / SPOB (Domestic)</option>
          </select>
        </div>

        {/* 🎯 DROPDOWN RUTE PERDAGANGAN (DIPERBARUI 100% RUTE PERTAMINA) */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">PIS Operations Route</label>
          <select 
            value={tradeRoute} 
            onChange={(e) => {
              const val = e.target.value;
              setTradeRoute(val);
              onRouteSelect(val); 
            }} 
            className="w-full bg-[#040812] border border-slate-700 rounded-md p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
          >
            {/* Rute Internasional (Crude Import & Gas Export) */}
            <option value="Middle East -> Cilacap (IDN)">Middle East → Cilacap, IDN (4,100 NM) [VLCC/Crude]</option>
            <option value="West Africa -> Balikpapan (IDN)">West Africa → Balikpapan, IDN (7,200 NM) [VLCC/Crude]</option>
            <option value="Bontang (IDN) -> Yokohama (JPN)">Bontang, IDN → Yokohama, JPN (2,600 NM) [Gas Carrier]</option>
            
            {/* Rute Regional & Domestik (Product Carrier & SPOB) */}
            <option value="Singapore -> Jakarta (IDN)">Singapore → Jakarta, IDN (550 NM) [MR Tanker]</option>
            <option value="Dumai (IDN) -> Jakarta (IDN)">Dumai, IDN → Jakarta, IDN (650 NM) [MR Tanker]</option>
            <option value="Balikpapan (IDN) -> Surabaya (IDN)">Balikpapan, IDN → Surabaya, IDN (450 NM) [MR Tanker]</option>
            <option value="Balikpapan (IDN) -> Samarinda (IDN)">Balikpapan, IDN → Samarinda, IDN (60 NM) [Coastal/SPOB]</option>
          </select>
        </div>

        {/* SLIDER KECEPATAN */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-end">
            <label className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
              Target Speed: <span className="text-cyan-400 text-xs">{targetSpeed.toFixed(1)} Knots</span>
            </label>
          </div>
          <input type="range" min="10" max="18" step="0.5" value={targetSpeed} onChange={(e) => setTargetSpeed(parseFloat(e.target.value))} className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
          <div className="flex justify-between text-[9px] text-slate-500 font-mono uppercase">
            <span>Eco (10)</span><span>Normal (14)</span><span>Max (18)</span>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <button type="submit" disabled={isLoading} className="w-full bg-cyan-900/40 hover:bg-cyan-800/60 border border-cyan-700 text-cyan-300 text-xs font-bold tracking-widest uppercase py-3.5 rounded-md transition-all disabled:opacity-50 hover:shadow-[0_0_15px_rgba(8,145,178,0.4)]">
            {isLoading ? 'Executing AI Engine...' : 'Execute Simulation'}
          </button>
        </div>
      </form>
    </div>
  );
}