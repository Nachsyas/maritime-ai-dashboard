'use client';
import DashboardLayout from '@/components/ui/DashboardLayout';
import { queryPriceData, simulateVoyage } from '@/services/apiClient';
import { useEffect, useState } from 'react';

interface QueryHistory {
  timestamp: number; date: string; type: string; value: number; isForecast: boolean;
}

export default function TradingDeskPage() {
  const [activeTab, setActiveTab] = useState<'simulation' | 'query' | 'advisor'>('simulation');

  // --- STATE TAB SIMULASI (Voyage Estimator) ---
  const [formData, setFormData] = useState({
    vessel_class: 'VLCC - MT Pertamina Pride',
    trade_route: 'Ras Tanura (KSA) -> RU IV Cilacap',
    target_speed: 13.5
  });
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [isSimLoading, setIsSimLoading] = useState(false);

  // --- STATE TAB QUERY TANGGAL (Ledger) ---
  const [queryDate, setQueryDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [queryType, setQueryType] = useState<string>('VLSFO');
  const [isQueryLoading, setIsQueryLoading] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryHistory[]>([]);
  const [ledgerInsight, setLedgerInsight] = useState<{title: string, narrative: string, basis: string[]} | null>(null);

  // --- STATE TAB AI ADVISOR ---
  const [advisorMode, setAdvisorMode] = useState<'auto' | 'manual'>('auto');
  const [advisorDate, setAdvisorDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [manualInputs, setManualInputs] = useState({ vlsfo: 750.0, bdi: 1300, idr: 16000 });
  const [isAdvisorLoading, setIsAdvisorLoading] = useState(false);
  const [advisorResult, setAdvisorResult] = useState<{
    vlsfo: number; bdi: number; idr: number;
    summary: string; recommendation: string; urgency: 'Low' | 'Medium' | 'High';
    basis: string[];
    isManual?: boolean;
  } | null>(null);

  // Load history dari LocalStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('maritime_query_history');
    if (savedHistory) setQueryHistory(JSON.parse(savedHistory));
  }, []);

  // FUNGSI HANDLER SIMULASI RUTE
  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimLoading(true);
    try {
      const result = await simulateVoyage(formData);
      setSimulationResult(result);
    } catch (error) {
      alert("Gagal menghubungi AI Engine.");
    } finally {
      setIsSimLoading(false);
    }
  };

  // LOGIKA EXPLAINABLE AI UNTUK LEDGER (ALASAN FUNDAMENTAL)
  const generateLedgerInsight = (type: string, value: number, isForecast: boolean, date: string) => {
    const statusText = isForecast ? "Proyeksi AI" : "Data historis pasar";
    let narrative = "";
    let basis: string[] = [];

    if (type === 'VLSFO') {
        const isHigh = value > 780;
        narrative = `${statusText} pada tanggal ${date} menunjukkan VLSFO di level $${value.toFixed(2)}/Ton. `;
        if (isHigh) {
            narrative += `Tingginya harga ini didorong oleh korelasi positif terhadap premi risiko Brent Crude global akibat eskalasi geopolitik di jalur strategis (seperti Selat Hormuz). Pembatasan suplai memberikan tekanan pada ketersediaan stok di pelabuhan utama.`;
            basis = [
                "Indikator Utama: Brent Crude Risk Premium (USD)",
                "Korelasi Geopolitik: Sentimen NLP Berita Konflik (Timur Tengah/OPEC+)",
                "Logika Pasar: Keterbatasan suplai menaikkan harga spot bahan bakar (Law of Supply & Demand)"
            ];
        } else {
            narrative += `Level harga ini menunjukkan stabilisasi suplai energi. Sentimen berita geopolitik terpantau moderat, sehingga premi risiko asuransi maritim dan gangguan pasokan logistik tidak memberikan efek kejut.`;
            basis = [
                "Indikator Utama: Stabilitas Harga Penutupan Minyak Mentah Global",
                "Korelasi Geopolitik: Normalisasi Sentimen NLP Berita Global",
                "Logika Pasar: Ekuilibrium tercapai antara produksi kilang dan konsumsi armada logistik"
            ];
        }
    } else if (type === 'BDI') {
        const isHigh = value > 1400;
        narrative = `${statusText} pada tanggal ${date} mematok Indeks BDI di angka ${value.toFixed(0)} poin. `;
        if (isHigh) {
            narrative += `Lonjakan indeks ini secara fundamental terkait erat dengan tingginya anomali kemacetan pelabuhan (*port congestion*), khususnya di hub transit utama Asia seperti Singapura. Hal ini menyebabkan kelangkaan armada curah kering global.`;
            basis = [
                "Indikator Utama: Volume Permintaan Sewa Kapal Curah (Dry Bulk)",
                "Faktor Eksternal: Anomali Port Congestion (Kemacetan Pelabuhan Hub Transit)",
                "Logika Pasar: Minimnya kapal tersedia menaikkan daya tawar pemilik kapal (Freight Rates)"
            ];
        } else {
            narrative += `Angka ini mencerminkan ekuilibrium antara ketersediaan tonase kapal dan permintaan pengangkutan kargo global. Tidak ada hambatan berarti pada *chokepoints* logistik maritim.`;
            basis = [
                "Indikator Utama: Utilisasi Armada Logistik Global Normal",
                "Faktor Eksternal: Kelancaran Arus Chokepoints (Terusan Suez/Panama)",
                "Logika Pasar: Rotasi kapal lancar menekan inflasi biaya sewa kargo"
            ];
        }
    } else if (type === 'IDR') {
        const isWeak = value > 16500;
        narrative = `${statusText} pada tanggal ${date} merekam kurs pada level Rp ${value.toLocaleString()}/USD. `;
        if (isWeak) {
            narrative += `Pelemahan ini ditekan oleh eksternalitas kebijakan suku bunga Federal Reserve (The Fed) AS yang bersifat agresif, memicu keluarnya aliran modal asing. Dampaknya, Bank Indonesia (BI) dihadapkan pada volatilitas yang menekan daya beli OPEX domestik.`;
            basis = [
                "Indikator Makro: Selisih Suku Bunga BI Rate vs The Fed (Fed Funds Rate)",
                "Indikator Pasar: Indeks Dolar AS (DXY) Menguat",
                "Logika Pasar: Capital Outflow memaksa depresiasi nilai tukar negara berkembang"
            ];
        } else {
            narrative += `Posisi kurs ini mengindikasikan efektivitas intervensi Bank Indonesia di pasar spot. Stabilitas indeks Dolar (DXY) secara global memberikan ruang aman bagi beban operasional pengadaan bahan bakar.`;
            basis = [
                "Indikator Makro: Stabilitas Cadangan Devisa & Suku Bunga Acuan BI",
                "Indikator Pasar: Indeks Dolar AS (DXY) Terkendali",
                "Logika Pasar: Fundamental ekonomi domestik kuat menjaga paritas daya beli"
            ];
        }
    }

    return { title: `${type} Fundamental Analysis`, narrative, basis };
  };

  // FUNGSI HANDLER QUERY TANGGAL (NEW)
  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsQueryLoading(true);
    setLedgerInsight(null);
    try {
      const result = await queryPriceData(queryDate, queryType);
      if (result.status === 'success') {
        const newRecord: QueryHistory = {
          timestamp: Date.now(), date: result.date, type: result.type, value: result.value, isForecast: result.isForecast
        };
        const updatedHistory = [newRecord, ...queryHistory];
        setQueryHistory(updatedHistory);
        localStorage.setItem('maritime_query_history', JSON.stringify(updatedHistory));
        
        const insight = generateLedgerInsight(result.type, result.value, result.isForecast, result.date);
        setLedgerInsight(insight);
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("Gagal menarik data tanggal tersebut.");
    } finally {
      setIsQueryLoading(false);
    }
  };

  // 🎯 FITUR BARU: KLIK RIWAYAT UNTUK MENAMPILKAN ULANG INSIGHT
  const handleHistoryClick = (item: QueryHistory) => {
    // Sinkronkan form kiri dengan item yang diklik
    setQueryDate(item.date);
    setQueryType(item.type);
    
    // Generate ulang AI Insight khusus untuk item riwayat ini
    const insight = generateLedgerInsight(item.type, item.value, item.isForecast, item.date);
    setLedgerInsight(insight);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const clearHistory = () => {
    setQueryHistory([]);
    localStorage.removeItem('maritime_query_history');
    setLedgerInsight(null);
  };

  // --- LOGIKA AI ADVISOR + PEMBUATAN 'BASIS' (ALASAN KEPUTUSAN) ---
  const generateAdvisorNarrative = (vlsfo: number, bdi: number, idr: number) => {
    let summary = ""; let recommendation = ""; let urgency: 'Low' | 'Medium' | 'High' = 'Low';
    let basis: string[] = [];

    const isVlsfoHigh = vlsfo > 780; const isVlsfoLow = vlsfo < 720;
    const isBdiHigh = bdi > 1400; const isIdrWeak = idr > 16500;

    summary = `Analisis skenario menunjukkan ${isVlsfoHigh ? "tekanan biaya energi tinggi" : isVlsfoLow ? "pelonggaran biaya operasional" : "stabilitas biaya"} dengan proyeksi VLSFO sebesar $${vlsfo.toFixed(2)}. `;
    if (isBdiHigh) summary += `Didukung indeks BDI yang kuat (${bdi.toFixed(0)} pts), pasar kargo berada dalam fase ekspansif. `;
    else summary += `Indeks BDI yang moderat (${bdi.toFixed(0)} pts) mengindikasikan permintaan kargo yang stabil namun terbatas. `;
    if (isIdrWeak) summary += `Kelemahan Rupiah (Rp ${idr.toLocaleString()}) menjadi variabel risiko utama dalam konversi OPEX.`;
    else summary += `Nilai tukar Rupiah (Rp ${idr.toLocaleString()}) memberikan bantalan ekonomi yang cukup aman bagi perusahaan.`;

    if (isVlsfoHigh && isIdrWeak) {
        urgency = 'High'; 
        recommendation = "STRATEGY ALERT: Jalankan protokol Slow Steaming (reduksi kecepatan 10-15%). Tunda pembelian spot market dan maksimalkan pemakaian stok bunker. Lakukan lindung nilai (hedging) valas untuk mengamankan biaya kuartal depan.";
        basis.push(`Pemicu 1: VLSFO > $780/Ton (Indikasi ledakan OPEX bahan bakar)`);
        basis.push(`Pemicu 2: Kurs > Rp16.500/USD (Indikasi kerugian konversi valas parah)`);
        basis.push(`Logika Strategi: Kombinasi dua indikator ini menciptakan 'Double-Hit Margin'. Penurunan kecepatan (Slow Steaming) adalah satu-satunya mitigasi deterministik untuk memotong konsumsi bahan bakar secara instan.`);
    } else if (isVlsfoLow && !isIdrWeak) {
        urgency = 'Medium'; 
        recommendation = "AGGRESSIVE ACTION: Optimalkan pengisian bahan bakar di pelabuhan transit (Singapore Hub). Manfaatkan efisiensi biaya saat ini untuk melakukan perawatan armada (dry-docking) atau ekspansi rute baru selagi margin tinggi.";
        basis.push(`Pemicu 1: VLSFO < $720/Ton (Indikasi bahan bakar sangat murah)`);
        basis.push(`Pemicu 2: Kurs Terkendali (Pengadaan dalam Rupiah aman)`);
        basis.push(`Logika Strategi: Hukum Arbitrase Operasional. Kunci pengeluaran (Lock-in Expenses) saat komoditas anjlok untuk memperlebar Margin Kotor (Gross Margin) di siklus pelayaran berikutnya.`);
    } else if (isVlsfoHigh && isBdiHigh) {
        urgency = 'Medium'; 
        recommendation = "OPERATIONAL FOCUS: Beban bahan bakar memang tinggi, namun pasar kargo sangat aktif. Maksimalkan utilisasi armada untuk mengejar kontrak charter dengan margin premium. Kecepatan kapal dapat dipertahankan di level normal untuk memaksimalkan frekuensi muatan.";
        basis.push(`Pemicu 1: VLSFO > $780/Ton (Beban operasi naik)`);
        basis.push(`Pemicu 2: BDI > 1400 Poin (Harga sewa armada/pendapatan ikut naik drastis)`);
        basis.push(`Logika Strategi: Pendapatan Premium dari BDI tinggi mampu mengompensasi (offset) beban bahan bakar. Pengurangan kecepatan (Slow Steaming) justru akan merugikan frekuensi pengiriman (Opportunity Cost).`);
    } else {
        urgency = 'Low'; 
        recommendation = "MAINTAIN EFFICIENCY: Lanjutkan pengawasan ketat terhadap rute pelayaran. Kondisi pasar berada di titik aman untuk operasional standar. Pastikan pengisian BBM dilakukan tepat waktu (Just-in-Time).";
        basis.push(`Pemicu: Seluruh metrik (VLSFO, BDI, IDR) berada dalam titik Ekuilibrium (Wajar).`);
        basis.push(`Logika Strategi: Pendekatan reaktif pasif. Tidak diperlukan manuver agresif yang berisiko merusak struktur rantai pasok reguler.`);
    }

    return { summary, recommendation, urgency, basis };
  };

  const handleAdvisorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdvisorLoading(true);
    try {
      let finalVlsfo, finalBdi, finalIdr;
      if (advisorMode === 'auto') {
        const [vlsfoRes, bdiRes, idrRes] = await Promise.all([
          queryPriceData(advisorDate, 'VLSFO'), queryPriceData(advisorDate, 'BDI'), queryPriceData(advisorDate, 'IDR')
        ]);
        if (vlsfoRes.status === 'error' || bdiRes.status === 'error' || idrRes.status === 'error') {
             alert("Data tidak tersedia untuk tanggal tersebut. Coba tanggal lain atau gunakan mode Manual.");
             setIsAdvisorLoading(false); return;
        }
        finalVlsfo = vlsfoRes.value; finalBdi = bdiRes.value; finalIdr = idrRes.value;
      } else {
        finalVlsfo = manualInputs.vlsfo; finalBdi = manualInputs.bdi; finalIdr = manualInputs.idr;
      }
      const narrative = generateAdvisorNarrative(finalVlsfo, finalBdi, finalIdr);
      setAdvisorResult({
        vlsfo: finalVlsfo, bdi: finalBdi, idr: finalIdr,
        summary: narrative.summary, recommendation: narrative.recommendation,
        urgency: narrative.urgency, basis: narrative.basis, isManual: advisorMode === 'manual'
      });
    } catch (error) {
      alert("Gagal memproses data AI Advisor.");
    } finally {
      setIsAdvisorLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col gap-6 relative z-10 pb-4 h-max min-h-full">
        
        {/* HEADER & TAB NAVIGATION */}
        <div className="glass-panel p-6 shrink-0 flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-wide flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              Trading Desk
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">AI-Powered Forecasting & Executive Strategies</p>
          </div>
          <div className="flex bg-[#040812] rounded-lg p-1 border border-slate-800 flex-wrap">
            <button onClick={() => setActiveTab('simulation')} className={`px-4 py-2 text-xs font-mono uppercase rounded-md transition-all ${activeTab === 'simulation' ? 'bg-purple-900/50 text-purple-400 border border-purple-700/50' : 'text-slate-500 hover:text-slate-300'}`}>Estimator</button>
            <button onClick={() => setActiveTab('query')} className={`px-4 py-2 text-xs font-mono uppercase rounded-md transition-all ${activeTab === 'query' ? 'bg-cyan-900/50 text-cyan-400 border border-cyan-700/50' : 'text-slate-500 hover:text-slate-300'}`}>Ledger</button>
            <button onClick={() => setActiveTab('advisor')} className={`px-4 py-2 text-xs font-mono uppercase rounded-md transition-all ${activeTab === 'advisor' ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-700/50' : 'text-slate-500 hover:text-slate-300'}`}>AI Advisor</button>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* VIEW 1: VOYAGE ESTIMATOR                             */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'simulation' && (
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in duration-300">
            {/* PANEL KIRI: FORM */}
            <div className="col-span-1 lg:col-span-4 glass-panel p-6 flex flex-col h-full">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-purple-400 mb-6 border-b border-slate-800 pb-3">Simulasi Rute</h3>
              <form onSubmit={handleSimulateSubmit} className="flex flex-col gap-5 flex-1">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Armada PIS (Vessel Fleet)</label>
                  <select name="vessel_class" value={formData.vessel_class} onChange={handleInputChange} className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-purple-500">
                    <option value="VLCC - MT Pertamina Pride">VLCC - MT Pertamina Pride</option>
                    <option value="Suezmax - MT Gamsunoro">Suezmax - MT Gamsunoro</option>
                    <option value="Aframax - MT Gamkonora">Aframax - MT Gamkonora</option>
                    <option value="MR Tanker - MT Pangkalan Brandan">MR Tanker - Pangkalan Brandan</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Rute Suplai</label>
                  <select name="trade_route" value={formData.trade_route} onChange={handleInputChange} className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-purple-500">
                      <option value="Ras Tanura (KSA) -> RU IV Cilacap">Ras Tanura ➔ RU IV Cilacap</option>
                      <option value="Singapore -> Jakarta (IDN)">Singapura ➔ Tanjung Priok</option>
                      <option value="RU II Dumai -> Tanjung Priok (JKT)">RU II Dumai ➔ Tanjung Priok</option>
                      <option value="Balikpapan (IDN) -> Surabaya (IDN)">RU V Balikpapan ➔ Tanjung Perak</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Kecepatan (Knots)</label>
                  <input type="number" name="target_speed" min="8" max="20" step="0.5" value={formData.target_speed} onChange={handleInputChange} className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-purple-500"/>
                </div>
                <button type="submit" disabled={isSimLoading} className="mt-auto p-4 rounded-lg font-bold tracking-widest text-xs uppercase bg-purple-600 hover:bg-purple-500 text-white transition-all disabled:opacity-50">
                  {isSimLoading ? 'Menghitung AI...' : 'Jalankan Kalkulasi'}
                </button>
              </form>
            </div>

            {/* PANEL KANAN: HASIL & AI DECISION */}
            <div className="col-span-1 lg:col-span-8 glass-panel p-6 flex flex-col overflow-y-auto h-full">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-cyan-400 mb-6 border-b border-slate-800 pb-3">Hasil Proyeksi Biaya</h3>
              {simulationResult ? (
                <div className="flex flex-col gap-6 animate-in fade-in duration-500">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-[#040812] border border-slate-800 p-4 rounded-lg text-center"><div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mb-2">Jarak</div><div className="text-xl font-bold text-slate-200">{simulationResult.route_distance_nm} NM</div></div>
                    <div className="bg-[#040812] border border-slate-800 p-4 rounded-lg text-center"><div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mb-2">Durasi</div><div className="text-xl font-bold text-slate-200">{simulationResult.voyage_days} Hari</div></div>
                    <div className="bg-[#040812] border border-slate-800 p-4 rounded-lg text-center border-l-2 border-l-rose-500"><div className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mb-2">Estimasi BBM</div><div className="text-xl font-bold text-rose-400">{simulationResult.estimated_fuel_tons} Ton</div></div>
                  </div>
                  
                  <div className="border border-cyan-900/30 bg-cyan-950/10 rounded-lg p-5">
                     <h4 className="text-[9px] uppercase tracking-widest font-mono text-cyan-500 mb-4">Prediksi AI Saat Tiba</h4>
                     <div className="grid grid-cols-2 gap-4">
                       <div><div className="text-[10px] text-slate-500 font-mono mb-1">VLSFO Price</div><div className="text-lg font-bold text-cyan-400">${simulationResult.predicted_bunker_price} / Ton</div></div>
                       <div><div className="text-[10px] text-slate-500 font-mono mb-1">USD/IDR Rate</div><div className="text-lg font-bold text-purple-400">Rp {simulationResult.predicted_idr_rate.toLocaleString()}</div></div>
                     </div>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-slate-900 to-[#040812] border border-slate-700 rounded-xl">
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mb-2">Total Projected Bunker Cost</div>
                    <div className="text-4xl font-bold text-white mb-2">Rp {simulationResult.total_cost_idr.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-sm font-mono text-emerald-400">Setara $ {simulationResult.total_cost_usd.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                  </div>

                  <div className="mt-2 border-t border-slate-800 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                        <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-purple-400 font-mono">AI Operational Assessment</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-purple-950/10 border border-purple-900/30 p-4 rounded-lg">
                            <span className="text-[9px] text-slate-500 uppercase font-mono block mb-2">Efficiency Verdict</span>
                            <p className="text-xs text-slate-300 leading-relaxed">
                                {formData.target_speed > 15 ? <span className="text-rose-400 font-bold">HIGH CONSUMPTION:</span> : <span className="text-emerald-400 font-bold">OPTIMAL RANGE:</span>} Kecepatan {formData.target_speed} Knots pada rute ini menghasilkan konsumsi BBM sebesar {simulationResult.estimated_fuel_tons} Ton. 
                                {formData.target_speed > 15 && " Terdapat pemborosan biaya kuadratik akibat hambatan hidrodinamika yang tinggi."}
                            </p>
                        </div>
                        <div className="bg-cyan-950/10 border border-cyan-900/30 p-4 rounded-lg">
                            <span className="text-[9px] text-slate-500 uppercase font-mono block mb-2">Strategic Decision</span>
                            <div className="text-xs font-bold text-white mb-1">
                                {formData.target_speed > 14 && simulationResult.predicted_bunker_price > 750 ? "REKOMENDASI: REDUKSI KECEPATAN" : "REKOMENDASI: LANJUTKAN OPERASI"}
                            </div>
                            <p className="text-[10px] text-slate-400 leading-relaxed">
                                {formData.target_speed > 14 && simulationResult.predicted_bunker_price > 750 ? "Disarankan menurunkan kecepatan ke 12.5 Knots untuk menghemat estimasi biaya hingga 12% mengingat harga VLSFO diprediksi tinggi." : "Parameter pelayaran saat ini berada dalam titik ekuilibrium biaya. Jadwal tiba diprioritaskan."}
                            </p>
                        </div>

                        <div className="bg-slate-900/50 border border-slate-700/50 p-4 rounded-lg md:col-span-2">
                           <span className="text-[9px] text-slate-400 uppercase font-mono block mb-2 font-bold border-b border-slate-700 pb-1">Basis Analisis AI (Fundamental Logic)</span>
                           <ul className="text-[10px] text-slate-400 font-mono list-disc pl-4 space-y-1 mt-2">
                              <li>Variabel Input: Jarak Trayek ({simulationResult.route_distance_nm} NM) & Kecepatan Target ({formData.target_speed} Knots).</li>
                              <li>Hukum Fisika (Hidrodinamika): Konsumsi bahan bakar kapal meningkat secara geometris/kuadratik ketika kecepatan di atas ambang batas 14 Knots.</li>
                              <li>Variabel Risiko Pasar: Harga VLSFO diproyeksikan pada level ${simulationResult.predicted_bunker_price}/Ton pada {simulationResult.voyage_days} hari ke depan (Saat kedatangan).</li>
                           </ul>
                        </div>
                    </div>
                    <div className="mt-4 flex justify-end">
                        <div className={`px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase border ${simulationResult.total_cost_usd > 1000000 ? 'bg-rose-900/20 border-rose-500 text-rose-500' : 'bg-emerald-900/20 border-emerald-500 text-emerald-500'}`}>
                            Shipment Status: {simulationResult.total_cost_usd > 1000000 ? 'HIGH BUDGET RISK' : 'APPROVED WITHIN BUDGET'}
                        </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/20 font-mono text-xs tracking-widest uppercase">Menunggu Parameter Input...</div>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 2: DATA QUERY & HISTORY LEDGER                  */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'query' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in duration-300">
            {/* PANEL KIRI: FORM QUERY & AI INSIGHT */}
            <div className="col-span-1 lg:col-span-4 glass-panel p-6 flex flex-col h-full gap-6">
              <div>
                <h3 className="text-xs font-semibold tracking-widest uppercase text-cyan-400 mb-6 border-b border-slate-800 pb-3">Tarik Data Tanggal</h3>
                <form onSubmit={handleQuerySubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Pilih Tanggal</label>
                    <input type="date" value={queryDate} onChange={(e) => setQueryDate(e.target.value)} required className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-cyan-500 [color-scheme:dark]" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">Jenis Data</label>
                    <select value={queryType} onChange={(e) => setQueryType(e.target.value)} className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-cyan-500">
                      <option value="VLSFO">Bunker Fuel VLSFO (USD/Ton)</option>
                      <option value="BDI">Baltic Dry Index (Points)</option>
                      <option value="IDR">Kurs USD to IDR (Rupiah)</option>
                    </select>
                  </div>
                  <button type="submit" disabled={isQueryLoading} className="p-4 rounded-lg font-bold tracking-widest text-xs uppercase bg-cyan-600 hover:bg-cyan-500 text-white transition-all disabled:opacity-50">
                    {isQueryLoading ? 'Mencari Data...' : 'Cari Harga'}
                  </button>
                </form>
              </div>

              {/* AI DATA INSIGHT DENGAN KOTAK BASIS */}
              {ledgerInsight && (
                  <div className="flex-1 bg-cyan-950/10 border border-cyan-900/30 rounded-xl p-5 flex flex-col animate-in slide-in-from-bottom-2 fade-in duration-300 overflow-y-auto">
                      <div className="flex items-center gap-2 mb-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                          <h4 className="text-[10px] uppercase tracking-widest font-bold text-cyan-400 font-mono">AI Contextual Insight</h4>
                      </div>
                      <span className="text-xs font-bold text-white mb-2">{ledgerInsight.title}</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed italic border-l-2 border-cyan-700 pl-3 mb-4">
                          "{ledgerInsight.narrative}"
                      </p>
                      
                      <div className="mt-auto bg-slate-900/60 p-3 rounded border border-slate-700/50">
                          <span className="text-[8px] text-slate-400 uppercase font-mono block font-bold mb-2">Variabel Eksternal (Basis Analisis):</span>
                          <ul className="text-[9px] text-slate-400 font-mono list-disc pl-3 space-y-1">
                              {ledgerInsight.basis.map((item, index) => (
                                  <li key={index}>{item}</li>
                              ))}
                          </ul>
                      </div>
                  </div>
              )}
            </div>

            {/* PANEL KANAN: HISTORY LEDGER */}
            <div className="col-span-1 lg:col-span-8 glass-panel flex flex-col h-[500px]">
              <div className="p-4 border-b border-slate-800 bg-[#040812]/50 flex justify-between items-center rounded-t-xl shrink-0">
                <h3 className="text-xs font-semibold tracking-widest uppercase text-slate-300">Riwayat Pencarian (Ledger)</h3>
                <button onClick={clearHistory} className="text-[9px] font-mono text-rose-400 hover:text-rose-300 border border-rose-900/50 bg-rose-950/30 px-2 py-1 rounded transition-colors">
                  Clear History
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-slate-700">
                {queryHistory.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 text-xs font-mono uppercase tracking-widest border-2 border-dashed border-slate-800 rounded-lg">Belum ada rekam jejak.</div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {queryHistory.map((item, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleHistoryClick(item)}
                        className="flex justify-between items-center bg-[#040812] border border-slate-800 p-4 rounded-lg hover:border-cyan-700/50 hover:bg-cyan-950/20 cursor-pointer transition-all group"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">{item.date}</span>
                          <span className="text-[9px] text-slate-500 font-mono">{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="block text-[9px] text-slate-400 uppercase tracking-widest">{item.type}</span>
                            <span className="block text-sm font-bold text-cyan-400">
                              {item.type === 'IDR' ? `Rp ${item.value.toLocaleString()}` : item.type === 'VLSFO' ? `$${item.value.toFixed(2)}` : `${item.value.toFixed(2)} pts`}
                            </span>
                          </div>
                          <div>
                            {item.isForecast ? (
                              <span className="px-2 py-1 text-[9px] rounded bg-cyan-900/30 text-cyan-400 border border-cyan-800 font-mono">PREDIKSI AI</span>
                            ) : (
                              <span className="px-2 py-1 text-[9px] rounded bg-slate-800/50 text-slate-300 border border-slate-700 font-mono">HISTORIS</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* VIEW 3: AI EXECUTIVE ADVISOR                         */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'advisor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full animate-in fade-in duration-300">
            {/* PANEL KIRI: INPUT AREA */}
            <div className="col-span-1 lg:col-span-4 glass-panel p-6 flex flex-col">
              <h3 className="text-xs font-semibold tracking-widest uppercase text-emerald-400 mb-6 border-b border-slate-800 pb-3 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                Parameter Analisis
              </h3>
              
              <div className="flex bg-[#040812] rounded-lg p-1 border border-slate-800 mb-6">
                <button onClick={() => setAdvisorMode('auto')} className={`flex-1 py-2 text-[10px] uppercase font-bold rounded ${advisorMode === 'auto' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>Otomatis (By Date)</button>
                <button onClick={() => setAdvisorMode('manual')} className={`flex-1 py-2 text-[10px] uppercase font-bold rounded ${advisorMode === 'manual' ? 'bg-emerald-600 text-white' : 'text-slate-500'}`}>Manual (Scenario)</button>
              </div>

              <form onSubmit={handleAdvisorSubmit} className="flex flex-col gap-4 flex-1">
                {advisorMode === 'auto' ? (
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase text-slate-500 font-mono tracking-widest">Pilih Tanggal Strategis</label>
                    <input type="date" value={advisorDate} onChange={(e) => setAdvisorDate(e.target.value)} required className="bg-[#040812] border border-slate-700 text-slate-300 text-sm rounded-lg p-3 outline-none focus:border-emerald-500 [color-scheme:dark]" />
                    <p className="text-[9px] text-slate-500 mt-2 leading-relaxed">Sistem akan menarik data harga dan menyusun analisis secara instan.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase text-slate-500 font-mono tracking-widest">VLSFO Price (USD/Ton)</label>
                        <input type="number" step="0.01" value={isNaN(manualInputs.vlsfo) ? '' : manualInputs.vlsfo} onChange={(e) => setManualInputs({...manualInputs, vlsfo: parseFloat(e.target.value) || 0})} required className="bg-[#040812] border border-slate-700 text-cyan-400 text-sm rounded-lg p-3 outline-none focus:border-emerald-500" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase text-slate-500 font-mono tracking-widest">BDI Index (Points)</label>
                        <input type="number" value={isNaN(manualInputs.bdi) ? '' : manualInputs.bdi} onChange={(e) => setManualInputs({...manualInputs, bdi: parseInt(e.target.value) || 0})} required className="bg-[#040812] border border-slate-700 text-emerald-400 text-sm rounded-lg p-3 outline-none focus:border-emerald-500" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] uppercase text-slate-500 font-mono tracking-widest">Kurs USD to IDR</label>
                        <input type="number" value={isNaN(manualInputs.idr) ? '' : manualInputs.idr} onChange={(e) => setManualInputs({...manualInputs, idr: parseInt(e.target.value) || 0})} required className="bg-[#040812] border border-slate-700 text-purple-400 text-sm rounded-lg p-3 outline-none focus:border-emerald-500" />
                    </div>
                  </div>
                )}
                
                <button type="submit" disabled={isAdvisorLoading} className="mt-auto p-4 rounded-lg font-bold tracking-widest text-xs uppercase bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-50 shadow-lg shadow-emerald-900/20">
                  {isAdvisorLoading ? 'AI Thinking...' : advisorMode === 'auto' ? 'Generate Reports' : 'Test Scenario'}
                </button>
              </form>
            </div>

            {/* PANEL KANAN: AI OUTPUT */}
            <div className="col-span-1 lg:col-span-8 glass-panel flex flex-col p-6 min-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700">
                <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-3">
                    <h3 className="text-xs font-semibold tracking-widest uppercase text-slate-300">AI Strategic Assessment</h3>
                    {advisorResult?.isManual && <span className="bg-amber-900/20 text-amber-500 text-[8px] font-mono border border-amber-800 px-2 py-0.5 rounded">SIMULATION MODE</span>}
                </div>
                
                {advisorResult ? (
                    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
                        {/* Indikator Angka */}
                        <div className="grid grid-cols-3 gap-4">
                            <MetricDisplay label="VLSFO" val={`$${advisorResult.vlsfo.toFixed(2)}`} color="text-cyan-400" />
                            <MetricDisplay label="BDI" val={`${advisorResult.bdi} pts`} color="text-emerald-400" />
                            <MetricDisplay label="IDR/USD" val={`Rp ${advisorResult.idr.toLocaleString()}`} color="text-purple-400" />
                        </div>

                        {/* Kesimpulan Keadaan */}
                        <div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-2">Market Condition Summary</div>
                            <div className="bg-[#0a0f1c]/80 border border-slate-700/50 p-5 rounded-xl text-slate-300 text-sm leading-relaxed font-sans">
                                {advisorResult.summary}
                            </div>
                        </div>

                        {/* Rekomendasi Aksi */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Recommended Action</div>
                                <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded border ${advisorResult.urgency === 'High' ? 'bg-rose-900/30 border-rose-800 text-rose-400' : advisorResult.urgency === 'Medium' ? 'bg-amber-900/30 border-amber-800 text-amber-400' : 'bg-slate-800 border-slate-600 text-slate-300'}`}>
                                    Priority: {advisorResult.urgency}
                                </span>
                            </div>
                            <div className={`p-6 rounded-xl border-l-4 ${advisorResult.urgency === 'High' ? 'bg-rose-950/20 border-rose-900/50 border-l-rose-500' : advisorResult.urgency === 'Medium' ? 'bg-amber-950/20 border-amber-900/50 border-l-amber-500' : 'bg-slate-800/30 border-slate-700 border-l-slate-500'}`}>
                                <p className={`text-sm md:text-base font-semibold leading-relaxed ${advisorResult.urgency === 'High' ? 'text-rose-300' : advisorResult.urgency === 'Medium' ? 'text-amber-300' : 'text-slate-300'}`}>
                                    "{advisorResult.recommendation}"
                                </p>
                            </div>
                        </div>

                        {/* KOTAK BASIS ANALISIS ADVISOR */}
                        <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-700/50 mt-2">
                            <span className="text-[9px] text-slate-500 uppercase font-mono block mb-2 font-bold border-b border-slate-800 pb-2">
                                Parameter Evaluasi Keputusan AI (Basis Kausalitas):
                            </span>
                            <ul className="text-[10px] text-slate-400 font-mono list-disc pl-4 space-y-1.5 mt-3">
                                {advisorResult.basis.map((item, idx) => (
                                    <li key={idx} className="leading-relaxed">{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/20 font-mono text-xs tracking-widest uppercase text-center p-10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        Select a mode and parameters to start AI Strategy Assessment
                    </div>
                )}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

function MetricDisplay({label, val, color}: {label:string, val:string, color:string}) {
    return (
        <div className="bg-[#040812] border border-slate-800 p-3 rounded-lg flex flex-col gap-1">
            <span className="text-[8px] text-slate-500 font-mono tracking-widest uppercase">{label}</span>
            <span className={`text-sm font-bold ${color}`}>{val}</span>
        </div>
    );
}