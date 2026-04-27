'use client';
import LiveNewsFeed from '@/components/analytics/LiveNewsFeed';
import D3Comparison from '@/components/charts/D3Comparison';
import RiskCausalityChart from '@/components/charts/RiskCausalityChart';
import DashboardLayout from '@/components/ui/DashboardLayout';
import { getAnalyticsData } from '@/services/apiClient';
import { useEffect, useState } from 'react';

export default function AnalyticsPage() {
  const [fullData, setFullData] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [metadata, setMetadata] = useState({ accuracy: 0, analyzed_days: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [activeTimeframe, setActiveTimeframe] = useState('1M');
  
  // 🎯 STATE BARU: Untuk melacak metrik di komponen induk
  const [activeMetric, setActiveMetric] = useState<'VLSFO' | 'BDI' | 'IDR'>('VLSFO');

  const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;
  const marketStatus = isWeekend ? "CLOSED (WEEKEND)" : "MARKET OPEN";
  const marketColor = isWeekend ? "text-amber-500" : "text-emerald-400";
  const marketBg = isWeekend ? "bg-amber-500" : "bg-emerald-400";

  const handleTimeframeChange = (tf: string, allData: any[] = fullData) => {
    setActiveTimeframe(tf);
    if (allData.length === 0) return;

    const historicalData = allData.filter(d => !d.isForecast);
    if (historicalData.length === 0) return;
    const today = new Date(historicalData[historicalData.length - 1].date);
    const startDate = new Date(today);

    if (tf === '1M') startDate.setMonth(today.getMonth() - 1);
    else if (tf === '6M') startDate.setMonth(today.getMonth() - 6);
    else if (tf === '1Y') startDate.setFullYear(today.getFullYear() - 1);
    else if (tf === '5Y') startDate.setFullYear(today.getFullYear() - 5);

    const filteredData = allData.filter(d => d.date >= startDate);
    setChartData(filteredData);
  };

  const fetchLiveAnalytics = async () => {
    try {
      const rawData = await getAnalyticsData();
      if (rawData.metadata) setMetadata(rawData.metadata);

      const timeseries = rawData.timeseries || rawData;
      const parsedData = timeseries.map((d: any) => ({
        ...d,
        date: new Date(d.date)
      }));
      
      setFullData(parsedData);
      
      setChartData((prevChart) => {
        if (prevChart.length === 0) {
          const hist = parsedData.filter((d:any) => !d.isForecast);
          if(hist.length > 0) {
            const start = new Date(hist[hist.length - 1].date);
            start.setMonth(start.getMonth() - 1);
            return parsedData.filter((d:any) => d.date >= start);
          }
        }
        const currentStart = prevChart[0]?.date || new Date();
        return parsedData.filter((d:any) => d.date >= currentStart);
      });

      setLastUpdated(new Date());
      setIsLoading(false);
    } catch (err) {
      console.error("Failed to load analytics:", err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchLiveAnalytics(); 
    const intervalId = setInterval(() => fetchLiveAnalytics(), 120000); 
    return () => clearInterval(intervalId); 
  }, []);

  useEffect(() => {
    const historicalData = chartData.filter((d: any) => !d.isForecast);
    if (historicalData.length > 1) {
      const today = historicalData[historicalData.length - 1];
      const past = historicalData[0];
      const calcTrend = (now: number, before: number) => {
        const diff = ((now - before) / before) * 100;
        return {
          value: diff.toFixed(1),
          status: diff >= 0 ? 'bullish' : 'bearish',
          text: `${diff >= 0 ? '+' : ''}${diff.toFixed(1)}% (${activeTimeframe})`
        };
      };

      setMetrics({
        fuel: { current: today.fuelPrice, trend: calcTrend(today.fuelPrice, past.fuelPrice) },
        bdi: { current: today.bdiIndex, trend: calcTrend(today.bdiIndex, past.bdiIndex) },
        idr: { current: today.idrRate, trend: calcTrend(today.idrRate, past.idrRate) }
      });
    }
  }, [chartData, activeTimeframe]);

  const displayedHistoricalDays = chartData.filter(d => !d.isForecast).length;
  const tableData = [...chartData].reverse();

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col gap-6 relative z-10 pb-4 h-max min-h-full">
        
        {/* HEADER PANEL */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 glass-panel p-6 shrink-0">
          <div>
            <div className="flex items-center gap-3">
               <h1 className="text-2xl font-bold text-white tracking-wide">
                 Global Analytics Hub
               </h1>
               <span className={`text-[9px] font-mono tracking-widest uppercase px-2 py-1 rounded border ${isWeekend ? 'border-amber-900/50 bg-amber-950/30 text-amber-500' : 'border-emerald-900/50 bg-emerald-950/30 text-emerald-400'} flex items-center gap-1.5`}>
                 <span className={`w-1.5 h-1.5 rounded-full ${marketBg} ${!isWeekend && 'animate-pulse'}`}></span>
                 {marketStatus}
               </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">Stochastic Model Forecast showing {displayedHistoricalDays.toLocaleString()} Historical Days</p>
          </div>
          <div className="flex gap-4 items-end">
            <div className="text-right border-r border-slate-700 pr-4">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mb-1">Status</div>
              {isLoading ? (
                <span className="text-xs text-amber-400 font-mono animate-pulse">UPDATING...</span>
              ) : (
                <div className="flex flex-col items-end">
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    LIVE
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {lastUpdated?.toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
            <div className="text-right border-r border-slate-700 pr-4 hidden md:block">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Model Accuracy</div>
              <div className="text-emerald-400 font-bold text-lg">{metadata.accuracy}%</div>
            </div>
            <div className="text-right hidden md:block">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Displayed Days</div>
              <div className="text-cyan-400 font-bold text-lg">{displayedHistoricalDays.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* 1. BARIS ATAS: D3 CHART & LIVE NEWS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[450px] shrink-0">
          <div className="col-span-1 lg:col-span-8 glass-panel p-6 flex flex-col relative h-[450px]">
            
            {/* 🎯 KONTROL GRAFIK (Semua Sejajar dalam 1 Baris) */}
            <div className="flex justify-between items-center z-20 mb-4">
                
                {/* Kiri: Tab Metrik (VLSFO, BDI, IDR) */}
                <div className="flex items-center bg-[#040812] border border-slate-800 rounded-lg p-1 w-max shadow-md">
                   <button 
                      onClick={() => setActiveMetric('VLSFO')}
                      className={`px-3 py-1.5 text-[9px] md:text-[10px] font-mono tracking-widest uppercase rounded transition-colors ${activeMetric === 'VLSFO' ? 'bg-cyan-900/50 text-cyan-400 border border-cyan-700/50' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                      VLSFO (USD)
                   </button>
                   <button 
                      onClick={() => setActiveMetric('BDI')}
                      className={`px-3 py-1.5 text-[9px] md:text-[10px] font-mono tracking-widest uppercase rounded transition-colors ${activeMetric === 'BDI' ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-700/50' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                      BDI Index
                   </button>
                   <button 
                      onClick={() => setActiveMetric('IDR')}
                      className={`px-3 py-1.5 text-[9px] md:text-[10px] font-mono tracking-widest uppercase rounded transition-colors ${activeMetric === 'IDR' ? 'bg-purple-900/50 text-purple-400 border border-purple-700/50' : 'text-slate-500 hover:text-slate-300'}`}
                   >
                      Kurs IDR
                   </button>
                </div>

                {/* Kanan: Navigasi Waktu & Export CSV */}
                <div className="flex gap-2 items-center">
                  <div className="flex gap-1 bg-[#040812] border border-slate-800 rounded-lg p-1 shadow-md">
                    {['1M', '6M', '1Y', '5Y'].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => handleTimeframeChange(tf, fullData)}
                        className={`px-3 py-1 text-[10px] font-mono rounded transition-all ${
                          activeTimeframe === tf
                            ? 'bg-cyan-900/60 text-cyan-400 border border-cyan-700/50 shadow-inner'
                            : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                        }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  
                  {!isLoading && chartData.length > 0 && (
                    <button 
                      onClick={() => {
                        const headers = ['Date', 'VLSFO Price (USD)', 'Baltic Dry Index (BDI)', 'IDR Exchange Rate', 'Data Type'];
                        const rows = chartData.map(d => {
                          const dateStr = d.date instanceof Date ? d.date.toISOString().split('T')[0] : d.date;
                          return [dateStr, d.fuelPrice.toFixed(2), d.bdiIndex.toFixed(2), d.idrRate.toFixed(2), d.isForecast ? 'AI Forecast' : 'Historical'];
                        });
                    
                        const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.setAttribute('href', url);
                        link.setAttribute('download', `PIS_Forecast_${activeMetric}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      title="Export Raw Data" 
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f172a] hover:bg-[#1e293b] border border-slate-600 rounded text-[9px] text-slate-300 transition-colors font-mono tracking-widest uppercase shadow-md"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                       Export CSV
                    </button>
                  )}
                </div>

            </div>

            {/* Komponen Chart (Sekarang menerima activeMetric dari atas) */}
            <D3Comparison data={chartData} isLoading={isLoading} activeMetric={activeMetric} />
          </div>

          <div className="col-span-1 lg:col-span-4 h-[450px]">
            <LiveNewsFeed />
          </div>
        </div>

        {/* 2. BARIS TENGAH: METRIC CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
          <MetricCard
            title="BUNKER FUEL (VLSFO)"
            value={metrics ? `$${metrics.fuel.current.toLocaleString()}` : "Loading..."}
            trend={metrics ? metrics.fuel.trend.text : "..."}
            status={metrics ? metrics.fuel.trend.status : "neutral"}
            desc="Harga pasar riil berdasarkan volatilitas historis jangka panjang."
          />
          <MetricCard
            title="BALTIC DRY INDEX"
            value={metrics ? `${metrics.bdi.current.toLocaleString()} PTS` : "Loading..."}
            trend={metrics ? metrics.bdi.trend.text : "..."}
            status={metrics ? metrics.bdi.trend.status : "neutral"}
            desc="Indikator permintaan sewa armada curah kering maritim dunia."
          />
          <MetricCard
            title="USD TO IDR"
            value={metrics ? `Rp ${metrics.idr.current.toLocaleString()}` : "Loading..."}
            trend={metrics ? metrics.idr.trend.text : "..."}
            status={metrics ? metrics.idr.trend.status : "neutral"}
            desc="Stabilitas kurs yang mempengaruhi total biaya operasional pelayaran."
          />
        </div>

        {/* 3. KOMPONEN GRAFIK KAUSALITAS GEOPOLITIK */}
        <div className="shrink-0 w-full animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
          <RiskCausalityChart />
        </div>

        {/* 4. BARIS BAWAH: COMMODITY LEDGER TABLE */}
        <div className="glass-panel flex flex-col mt-2 h-[400px] overflow-hidden shrink-0">
          <div className="p-4 border-b border-slate-800 bg-[#0a0f1c]/80 flex justify-between items-center z-10">
            <div>
               <h3 className="text-xs font-semibold tracking-widest uppercase text-cyan-400 flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                 Commodity Ledger & AI Forecast
               </h3>
               <p className="text-[9px] text-slate-500 font-mono mt-1 hidden md:block">
                 Hasil peramalan AI (AI Forecast) pada tabel ini dikalkulasi berdasarkan volatilitas sentimen geopolitik dan indeks proksi makroekonomi (VIX, dll).
               </p>
            </div>
            <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Showing {tableData.length} Records</span>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#0a0f1c] shadow-md z-10 text-[10px] uppercase tracking-widest text-slate-500 font-mono border-b border-slate-800">
                <tr>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Bunker Fuel (VLSFO)</th>
                  <th className="p-4 font-medium">Baltic Dry Index</th>
                  <th className="p-4 font-medium">USD to IDR</th>
                  <th className="p-4 font-medium">Data Type</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-300 font-mono divide-y divide-slate-800/50">
                {tableData.map((row, idx) => {
                  const isToday = !row.isForecast && (idx === 0 || tableData[idx - 1].isForecast);
                  const isFuture = row.isForecast;

                  return (
                    <tr key={idx} className={`transition-colors hover:bg-slate-800/30 ${isToday ? 'bg-cyan-900/10' : ''}`}>
                      <td className="p-4 whitespace-nowrap text-slate-400">
                        {row.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className={`p-4 ${isFuture ? 'text-cyan-400/80' : isToday ? 'text-cyan-400 font-bold' : ''}`}>
                        ${row.fuelPrice.toFixed(2)}
                      </td>
                      <td className={`p-4 ${isFuture ? 'text-emerald-400/80' : isToday ? 'text-emerald-400 font-bold' : ''}`}>
                        {row.bdiIndex.toFixed(2)} pts
                      </td>
                      <td className={`p-4 ${isFuture ? 'text-purple-400/80' : isToday ? 'text-purple-400 font-bold' : ''}`}>
                        Rp {row.idrRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="p-4">
                        {isFuture ? (
                          <span className="px-2 py-1 text-[9px] rounded bg-cyan-900/30 text-cyan-400 border border-cyan-800">AI FORECAST</span>
                        ) : isToday ? (
                          <span className="px-2 py-1 text-[9px] rounded bg-emerald-900/30 text-emerald-400 border border-emerald-800 flex items-center gap-1 w-max">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> LIVE TODAY
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-600">HISTORICAL</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

function MetricCard({ title, value, trend, status, desc }: { title: string, value: string, trend: string, status: string, desc: string }) {
  const isBullish = status === 'bullish';
  const isBearish = status === 'bearish';
  return (
    <div className="p-5 rounded-xl transition-all bg-[#0a0f1c]/50 border border-slate-800 hover:border-slate-600 flex flex-col h-full relative overflow-hidden">
      <div className={`absolute top-0 left-0 w-1 h-full ${isBullish ? 'bg-emerald-500' : isBearish ? 'bg-rose-500' : 'bg-slate-500'}`}></div>
      <div className="flex justify-between items-start mb-4 pl-2">
        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">{title}</span>
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${isBullish ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-800' : isBearish ? 'bg-rose-900/30 text-rose-400 border border-rose-800' : 'bg-slate-800/50 text-slate-300 border border-slate-700'}`}>
          {trend}
        </span>
      </div>
      <div className="text-3xl font-bold tracking-tight text-white mb-3 pl-2">{value}</div>
      <p className="text-xs text-slate-500 leading-relaxed mt-auto border-t border-slate-800/50 pt-3 pl-2">{desc}</p>
    </div>
  );
}