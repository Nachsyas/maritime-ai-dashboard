'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// === KOMPONEN BARU: RUNNING TEXT (GLOBAL MARKET TICKER) ===
function GlobalMarketTicker() {
  return (
    <div className="w-full bg-[#000000] border-b border-slate-800 h-8 flex items-center overflow-hidden shrink-0 z-50 relative shadow-sm">
        
        {/* 🎯 SUNTIKAN CSS ANTI-GAGAL UNTUK ANIMASI MARQUEE */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes marquee-scroll {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          .animate-ticker {
            animation: marquee-scroll 30s linear infinite;
          }
          .animate-ticker:hover {
            animation-play-state: paused;
          }
        `}} />

        {/* Efek Gradasi (Fade) di Kiri dan Kanan agar teks masuk/keluar dengan halus */}
        <div className="absolute left-0 top-0 bottom-0 w-8 md:w-24 bg-gradient-to-r from-[#000000] to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-8 md:w-24 bg-gradient-to-l from-[#000000] to-transparent z-10"></div>
        
        {/* Pembungkus Teks Berjalan */}
        <div className="flex w-max animate-ticker">
            
            {/* KELOMPOK TEKS PERTAMA */}
            <div className="flex items-center gap-12 px-6 text-[10px] md:text-xs font-mono font-bold tracking-widest text-slate-300">
                <span className="flex items-center gap-2">
                    <span className="text-rose-500">🔴 GEOPOLITIK</span>
                    <span>Ketegangan Timur Tengah Kerek Premi Risiko Laut Merah 15%</span>
                </span>
                <span className="flex items-center gap-2">
                    <span className="text-emerald-500">🟢 GLOBAL</span>
                    <span>Indeks Kargo Curah (BDI) Sentuh 1,450 Pts Akibat Kemacetan Singapura</span>
                </span>
                <span className="flex items-center gap-2">
                    <span className="text-amber-500">🟡 FISKAL</span>
                    <span>The Fed Tahan Suku Bunga, BI Rate Dipertahankan Untuk Stabilisasi Rupiah</span>
                </span>
            </div>

            {/* KELOMPOK TEKS KEDUA (Duplikat persis kelompok pertama agar looping mulus tanpa putus) */}
            <div className="flex items-center gap-12 px-6 text-[10px] md:text-xs font-mono font-bold tracking-widest text-slate-300">
                <span className="flex items-center gap-2">
                    <span className="text-rose-500">🔴 GEOPOLITIK</span>
                    <span>Ketegangan Timur Tengah Kerek Premi Risiko Laut Merah 15%</span>
                </span>
                <span className="flex items-center gap-2">
                    <span className="text-emerald-500">🟢 GLOBAL</span>
                    <span>Indeks Kargo Curah (BDI) Sentuh 1,450 Pts Akibat Kemacetan Singapura</span>
                </span>
                <span className="flex items-center gap-2">
                    <span className="text-amber-500">🟡 FISKAL</span>
                    <span>The Fed Tahan Suku Bunga, BI Rate Dipertahankan Untuk Stabilisasi Rupiah</span>
                </span>
            </div>

        </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { 
      name: 'Global Map', 
      path: '/', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg> 
    },
    { 
      name: 'Analytics', 
      path: '/analytics', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg> 
    },
    { 
      name: 'Trading Desk', 
      path: '/trading-desk', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> 
    },
    { 
      name: 'Fleet 3D', 
      path: '/fleet-3d',
      icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20"/><path d="M20 12v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"/><path d="M9 12v-3a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v3"/></svg> 
    }
  ];

  return (
    <div className="flex h-screen bg-[#040812] text-slate-200 font-sans overflow-hidden selection:bg-cyan-900 selection:text-cyan-100 flex-col">
      
      {/* 🎯 KOTAK MERAH PADA GAMBAR: TICKER BERADA DI PALING ATAS SELURUH LAYAR */}
      <GlobalMarketTicker />

      {/* Area Konten Utama di bawah Ticker */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* 💻 SIDEBAR (MUNCUL DI DESKTOP/TABLET) */}
        <aside className="w-64 border-r border-slate-800 bg-[#0a0f1c] hidden md:flex flex-col shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-40 relative">
          <div className="p-6">
            <h1 className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 truncate">
              MARITIME AI
            </h1>
          </div>
          
          <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link href={item.path} key={item.name}>
                  <div className={`flex items-center gap-3 px-4 py-3.5 rounded-lg transition-all cursor-pointer ${
                    isActive ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-800/50 shadow-[0_0_15px_rgba(8,145,178,0.2)]' : 'text-slate-400 border border-transparent hover:bg-slate-800/50 hover:text-slate-200 hover:border-slate-700/50'
                  }`}>
                    {item.icon}
                    <span className="text-sm font-medium tracking-wide">{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="p-6 border-t border-slate-800 bg-[#040812]/30">
              <div className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">System Status</div>
              <div className="flex items-center gap-2 mt-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-xs text-emerald-400 font-mono tracking-wider truncate">ONLINE & CONNECTED</span>
              </div>
          </div>
        </aside>

        {/* AREA MAIN CONTENT & MOBILE HEADER */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900/20 via-[#040812] to-[#040812]">
          
          {/* 📱 MOBILE HEADER (MUNCUL DI HP) */}
          <header className="md:hidden w-full h-14 bg-[#0a0f1c] border-b border-slate-800 shrink-0 flex items-center px-4 relative z-40">
             <h1 className="text-sm font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                MARITIME AI
             </h1>
             <div className="ml-auto flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[9px] text-emerald-400 font-mono tracking-wider">ONLINE</span>
             </div>
          </header>

          {/* 📄 PAGE CONTENT (Bisa di-scroll) */}
          <main className="flex-1 overflow-y-auto scroll-smooth pb-20 md:pb-0 relative z-10">
            <div className="p-3 md:p-6 w-full min-h-full max-w-[100vw] overflow-x-hidden">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* 📱 MOBILE BOTTOM NAV (MUNCUL DI HP) */}
      <nav className="md:hidden fixed bottom-0 w-full h-16 bg-[#0a0f1c]/95 backdrop-blur-lg border-t border-slate-800 z-50 flex justify-around items-center px-2 pb-safe">
         {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link href={item.path} key={item.name} className="flex-1 flex justify-center">
                <div className={`flex flex-col items-center justify-center w-full h-full gap-1 p-2 transition-all ${
                  isActive ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'
                }`}>
                  <div className={`${isActive ? 'drop-shadow-[0_0_8px_rgba(8,145,178,0.8)] scale-110' : ''} transition-transform`}>
                     {item.icon}
                  </div>
                  <span className="text-[9px] font-medium tracking-wider">{item.name}</span>
                </div>
              </Link>
            );
          })}
      </nav>

    </div>
  );
}