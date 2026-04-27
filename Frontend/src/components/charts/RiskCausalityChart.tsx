'use client';
import { AlertCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis, YAxis
} from 'recharts';

export default function RiskCausalityChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/historical-data?dataset=risk_indicators');
        
        if (!response.ok) {
          throw new Error("Backend tidak merespons. Apakah Uvicorn sudah di-restart?");
        }
        
        const result = await response.json();
        
        if (result.status === 'success' && result.data && result.data.length > 0) {
          const formattedData = result.data.slice(-50).map((d: any) => ({
            ...d,
            geopolitical_risk_index: Number(d.geopolitical_risk_index) || 0,
            brent_risk_premium_usd: Number(d.brent_risk_premium_usd) || 0,
          }));
          setData(formattedData);
        } else {
          setErrorStatus(result.message || "Data CSV kosong atau tidak ditemukan.");
        }
      } catch (error: any) {
        console.error("Gagal menarik data:", error);
        setErrorStatus(error.message || "Gagal terhubung ke API Backend.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center bg-[#0a0f1c]/50 rounded-xl border border-slate-800">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-cyan-400 font-mono text-xs tracking-widest uppercase">Sinkronisasi Data Intelijen...</p>
        </div>
      </div>
    );
  }

  if (errorStatus || data.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center bg-rose-950/20 rounded-xl border border-rose-900/50">
        <div className="flex flex-col items-center text-center p-6">
          <AlertCircle className="text-rose-500 mb-3" size={40} />
          <h3 className="text-rose-400 font-bold mb-1">Gagal Memuat Data Historis</h3>
          <p className="text-slate-400 text-xs font-mono">{errorStatus || "Pastikan server Python (Uvicorn) sedang berjalan."}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="glass-panel p-6 flex flex-col relative overflow-hidden outline-none focus:outline-none"
      style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}
      tabIndex={-1}
    >
      {/* 🎯 SUNTIKAN CSS MUTLAK: Mengunci teks SVG Recharts agar 100% tidak bisa diblok */}
      <style dangerouslySetInnerHTML={{__html: `
        .recharts-wrapper, .recharts-wrapper:focus, svg:focus, .recharts-surface:focus {
           outline: none !important;
           border: none !important;
        }
        .recharts-wrapper text, 
        .recharts-legend-item-text {
          -webkit-user-select: none !important;
          -moz-user-select: none !important;
          -ms-user-select: none !important;
          user-select: none !important;
          pointer-events: none !important;
        }
      `}} />
      
      {/* HEADER KOMPONEN */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-sm font-semibold tracking-widest uppercase text-rose-400 flex items-center gap-2 mb-1">
            <AlertTriangle size={18} />
            Korelasi Risiko Geopolitik & Premium Harga Minyak
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Menganalisis dampak kepanikan pasar (VIX) terhadap lonjakan biaya operasional maritim (USD).
          </p>
        </div>
        <div className="bg-[#040812] px-3 py-1.5 rounded border border-emerald-900/50 flex items-center gap-2 hidden md:flex">
          <TrendingUp className="text-emerald-500" size={14} />
          <span className="text-emerald-500 font-mono text-[9px] font-bold tracking-widest uppercase">
            Data Historis Validated
          </span>
        </div>
      </div>

      {/* GRAFIK UTAMA */}
      <div style={{ width: '100%', height: '350px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
          >
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
            
            <XAxis 
              dataKey="date" 
              stroke="#64748b" 
              tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
              tickFormatter={(tick) => {
                const date = new Date(tick);
                if (isNaN(date.getTime())) return tick; 
                return date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
              }}
            />
            
            <YAxis 
              yAxisId="left" 
              stroke="#f59e0b" 
              tick={{ fill: '#f59e0b', fontSize: 10, fontFamily: 'monospace' }}
            />
            
            <YAxis 
              yAxisId="right" 
              orientation="right" 
              stroke="#0ea5e9" 
              tick={{ fill: '#0ea5e9', fontSize: 10, fontFamily: 'monospace' }}
              tickFormatter={(tick) => `$${tick}`}
            />
            
            <Tooltip 
              cursor={{ fill: '#1e293b', opacity: 0.4 }}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
              itemStyle={{ fontFamily: 'monospace', fontSize: '12px' }}
              labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '10px', marginBottom: '8px' }}
              labelFormatter={(label) => `PERIODE: ${label}`}
            />
            
            <Legend 
               wrapperStyle={{ paddingTop: '15px', fontSize: '11px', fontFamily: 'monospace', color: '#cbd5e1' }} 
            />

            <Bar 
              yAxisId="left" 
              name="Indeks Risiko Geopolitik (Poin)" 
              dataKey="geopolitical_risk_index" 
              fill="#f59e0b" 
              fillOpacity={0.7}
              radius={[2, 2, 0, 0]}
            />
            
            <Line 
              yAxisId="right" 
              name="Premium Harga Minyak (USD)" 
              type="monotone" 
              dataKey="brent_risk_premium_usd" 
              stroke="#0ea5e9" 
              strokeWidth={3} 
              dot={{ r: 3, fill: '#0f172a', strokeWidth: 2, stroke: '#0ea5e9' }}
              activeDot={{ r: 6, fill: '#38bdf8', stroke: '#0ea5e9', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}