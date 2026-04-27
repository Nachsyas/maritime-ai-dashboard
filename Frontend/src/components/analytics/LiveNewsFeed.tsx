'use client';
import { getMarketEvents } from '@/services/apiClient';
import { useEffect, useState } from 'react';

interface NewsItem {
  id: string;
  date: string;
  category: 'Geopolitik' | 'Fiskal' | 'Global';
  title: string;
  sentiment: number;
  impact: 'HIGH' | 'LOW';
  description?: string;
  impact_target?: string;
}

export default function LiveNewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // 🎯 STATE BARU UNTUK MENYIMPAN BERITA YANG SEDANG DIBACA
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  const fetchNews = async () => {
    try {
      setIsLoading(true);
      const data = await getMarketEvents();
      setNews(data);
    } catch (error) {
      console.error("Gagal menarik berita:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(() => fetchNews(), 120000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-[#0a0f1c]/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl relative">
      
      {/* HEADER PANEL */}
      <div className="p-4 border-b border-slate-800 bg-[#040812] flex justify-between items-center z-10 shrink-0">
        <h3 className="text-[10px] md:text-xs font-semibold tracking-widest uppercase text-cyan-400 flex items-center gap-2 font-mono">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>
          Live Market Wire
        </h3>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
        </span>
      </div>

      {/* NEWS LIST */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent p-2">
        {isLoading ? (
          <div className="flex flex-col gap-3 p-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse flex flex-col gap-2 p-3 bg-slate-800/20 rounded-lg">
                <div className="h-2 w-1/3 bg-slate-700/50 rounded"></div>
                <div className="h-3 w-full bg-slate-700/50 rounded"></div>
              </div>
            ))}
          </div>
        ) : news.length === 0 ? (
           <div className="text-center p-6 text-slate-500 text-xs font-mono">No news events available.</div>
        ) : (
          <div className="flex flex-col gap-2">
            {news.map((item) => {
              const isHighImpact = item.impact === 'HIGH';
              const isNegative = item.sentiment < 0;
              
              let catColor = "text-slate-400 border-slate-700 bg-slate-800/30";
              if (item.category === 'Geopolitik') catColor = "text-rose-400 border-rose-800/50 bg-rose-950/30";
              if (item.category === 'Global') catColor = "text-emerald-400 border-emerald-800/50 bg-emerald-950/30";
              if (item.category === 'Fiskal') catColor = "text-purple-400 border-purple-800/50 bg-purple-950/30";

              return (
                <div 
                  key={item.id} 
                  onClick={() => setSelectedArticle(item)} // 🎯 EVENT KLIK UNTUK MEMBUKA BERITA
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${isHighImpact ? 'border-slate-600 bg-slate-800/20 shadow-[0_0_10px_rgba(0,0,0,0.2)] hover:bg-slate-700/30' : 'border-transparent bg-transparent opacity-70 hover:opacity-100 hover:bg-slate-800/30'}`}
                >
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <span className="text-[9px] text-slate-500 font-mono flex items-center gap-1.5 whitespace-nowrap">
                      {isHighImpact && <span className={`w-1.5 h-1.5 rounded-full ${isNegative ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>}
                      {item.date}
                    </span>
                    <span className={`text-[8px] uppercase tracking-widest font-mono px-1.5 py-0.5 rounded border ${catColor}`}>
                      {item.category}
                    </span>
                  </div>
                  <h4 className={`text-xs font-semibold leading-relaxed ${isHighImpact ? 'text-slate-200' : 'text-slate-400 font-normal'}`}>
                    {item.title}
                  </h4>
                  {isHighImpact && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[8px] uppercase tracking-widest font-mono text-cyan-400 border border-cyan-800 bg-cyan-950/30 px-1 rounded">
                        AI IMPACT: VALIDATED
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* FOOTER */}
      <div className="p-2 border-t border-slate-800 bg-[#040812] text-center shrink-0">
        <span className="text-[8px] text-slate-600 font-mono tracking-widest uppercase">
          Powered by PIS Event Engine
        </span>
      </div>

      {/* 🎯 JENDELA PEMBACA BERITA (MODAL POP-UP) */}
      {selectedArticle && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0a0f1c] border border-slate-600 rounded-xl w-full max-h-full flex flex-col shadow-2xl overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-3 border-b border-slate-800 bg-[#040812]">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                Article Viewer
              </span>
              <button 
                onClick={() => setSelectedArticle(null)} 
                className="text-slate-500 hover:text-white bg-slate-800 hover:bg-rose-500/80 rounded-full w-6 h-6 flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-5 overflow-y-auto flex-1">
              <div className="flex gap-2 mb-4">
                <span className="text-[9px] uppercase tracking-widest font-mono px-2 py-1 rounded border border-slate-700 bg-slate-800/50 text-slate-300">
                  {selectedArticle.category}
                </span>
                <span className="text-[9px] uppercase tracking-widest font-mono px-2 py-1 rounded border border-slate-700 bg-slate-800/50 text-slate-300">
                  {selectedArticle.date}
                </span>
              </div>
              
              <h2 className="text-sm font-bold text-white mb-4 leading-relaxed">
                {selectedArticle.title}
              </h2>
              
              <div className="text-xs text-slate-300 leading-relaxed font-mono bg-[#040812] p-4 rounded-lg border border-slate-800 mb-6">
                {selectedArticle.description || "Tidak ada deskripsi detail untuk peristiwa ini."}
              </div>

              {/* AI Analysis Footer & Link Action */}
              <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
                <div className="flex justify-between items-end">
                  <h4 className="text-[9px] uppercase tracking-widest font-mono text-slate-500">AI Intelligence Analysis</h4>
                  
                  {/* 🎯 TOMBOL BUKA ARTIKEL ASLI (Hanya muncul jika beritanya punya URL/Live) */}
                  {selectedArticle.url && selectedArticle.url !== "#" && (
                    <a 
                      href={selectedArticle.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-cyan-900/30 hover:bg-cyan-800/50 text-cyan-400 border border-cyan-800/50 rounded flex items-center gap-1.5 text-[9px] font-mono tracking-widest uppercase transition-colors"
                    >
                      BACA ARTIKEL ASLI
                      <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    </a>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50">
                    <div className="text-[8px] text-slate-500 font-mono mb-1">SENTIMENT SCORE</div>
                    <div className={`text-xs font-bold ${selectedArticle.sentiment < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {selectedArticle.sentiment} 
                      <span className="text-[9px] font-normal ml-1 text-slate-400">
                        ({selectedArticle.sentiment < 0 ? 'Bearish' : 'Bullish'})
                      </span>
                    </div>
                  </div>
                  
                  <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50">
                    <div className="text-[8px] text-slate-500 font-mono mb-1">AFFECTED COMMODITIES</div>
                    <div className="text-xs font-bold text-cyan-400">
                      {selectedArticle.impact_target || "Global Market"}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}