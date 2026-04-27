'use client';
import PriceChart from '@/components/analytics/PriceChart';
import SimulationPanel from '@/components/forms/SimulationPanel';
import DashboardLayout from '@/components/ui/DashboardLayout';
import { simulateVoyage } from '@/services/apiClient';
import dynamic from 'next/dynamic';
import { useState } from 'react';

const AnimatedMap = dynamic(() => import('@/components/maps/AnimatedMap'), { ssr: false, loading: () => <LoadingBox text="Initializing Map..." /> });
const VesselModel = dynamic(() => import('@/components/3d/VesselModel'), { ssr: false, loading: () => <LoadingBox text="Loading 3D..." /> });

export default function Dashboard() {
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeShipClass, setActiveShipClass] = useState('VLCC');
  const [activeRoute, setActiveRoute] = useState('Middle East -> China');

  const handleSimulation = async (formData: any) => {
    setIsLoading(true);
    try {
      const result = await simulateVoyage(formData);
      setSimulationResult(result);
    } catch (error) {
      console.error("Simulation failed", error);
      alert("Koneksi API gagal.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      {/* GRID RESPONSIVE: 1 Kolom di HP, 12 Kolom di Layar Lebar */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 relative z-10">
        
        {/* PETA: Di HP tingginya min-h-[400px], di Desktop h-[55vh] */}
        <div className="col-span-1 lg:col-span-8 glass-panel min-h-[350px] md:min-h-[400px] lg:h-[55vh] relative p-1 z-0 order-1">
          <AnimatedMap route={activeRoute} />
        </div>

        {/* PANEL KONTROL */}
        <div className="col-span-1 lg:col-span-4 glass-panel min-h-[350px] lg:h-[55vh] order-2">
          <SimulationPanel 
            onSimulate={handleSimulation} 
            isLoading={isLoading} 
            onRouteSelect={setActiveRoute}
            onClassSelect={setActiveShipClass}
          />
        </div>

        {/* 3D VIEWER: Menyusut mulus di HP */}
        <div className="col-span-1 lg:col-span-5 glass-panel min-h-[250px] md:min-h-[300px] lg:h-[35vh] relative p-1 z-0 order-3 lg:order-3">
          <VesselModel shipClass={activeShipClass} />
        </div>

        {/* ANALYTICS BOARD */}
        <div className="col-span-1 lg:col-span-7 glass-panel min-h-[400px] lg:h-[35vh] p-4 md:p-6 flex flex-col order-4 lg:order-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs md:text-sm font-semibold tracking-widest uppercase text-cyan-400 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
              AI Telemetry & Analytics
            </h3>
            {simulationResult && (
              <span className="text-[8px] md:text-[9px] font-mono text-emerald-400 border border-emerald-500/30 bg-emerald-900/20 px-2 py-1 rounded">
                1 USD = Rp {simulationResult.predicted_idr_rate.toLocaleString()}
              </span>
            )}
          </div>
          
          {simulationResult ? (
            <div className="flex flex-col h-full gap-4">
              {/* METRIK: Grid mengecil di HP agar muat 2 per baris */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 md:gap-3">
                <DataCard title="BDI INDEX" value={simulationResult.predicted_bdi.toLocaleString()} unit="pts" />
                <DataCard title="PREDICTED" value={`$${simulationResult.predicted_bunker_price.toLocaleString()}`} unit="/ ton" />
                <DataCard title="FUEL EST." value={simulationResult.estimated_fuel_tons.toLocaleString()} unit="tons" />
                <DataCard title="DISTANCE" value={simulationResult.route_distance_nm.toLocaleString()} unit="NM" />
                
                <div className="col-span-2 lg:col-span-1 p-2 md:p-3 rounded-xl flex flex-col justify-center bg-cyan-900/20 border border-cyan-500/30">
                  <span className="text-[8px] md:text-[9px] text-slate-400 uppercase tracking-widest mb-1">TOTAL COST</span>
                  <div className="flex flex-col">
                    <span className="text-base md:text-lg font-bold text-cyan-400">${simulationResult.total_cost_usd.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    <span className="text-[9px] md:text-[10px] font-bold text-emerald-400">Rp {simulationResult.total_cost_idr.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 mt-2 p-3 bg-[#0a0f1c]/50 border border-slate-800 rounded-xl relative">
                <PriceChart basePrice={simulationResult.predicted_bunker_price} />
              </div>
            </div>
          ) : (
             <div className="flex-1 flex items-center justify-center border border-dashed border-slate-700/50 rounded-xl bg-[#0a0f1c]/30">
               <span className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest font-mono">Awaiting Simulation...</span>
             </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function LoadingBox({ text }: { text: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0a0f1c] rounded-xl border border-slate-800">
      <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-3"></div>
      <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">{text}</span>
    </div>
  );
}

function DataCard({ title, value, unit }: { title: string, value: string | number, unit: string }) {
  return (
    <div className="p-2 md:p-3 rounded-xl flex flex-col justify-center bg-[#0a0f1c]/50 border border-slate-800">
      <span className="text-[7px] md:text-[8px] text-slate-400 uppercase tracking-widest mb-1 truncate">{title}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-sm md:text-lg font-bold text-slate-200">{value}</span>
        <span className="text-[8px] md:text-[9px] text-slate-500 uppercase">{unit}</span>
      </div>
    </div>
  );
}