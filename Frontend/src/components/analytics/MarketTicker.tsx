'use client';

import { useEffect, useState } from 'react';

interface MarketEvent {
    id: string;
    date: string;
    title: string;
    sentiment: number;
}

export default function MarketTicker() {
    const [news, setNews] = useState<MarketEvent[]>([]);

    useEffect(() => {
        // Tarik data berita live dari backend (FinBERT)
        fetch('http://localhost:8000/api/market-events')
            .then(res => res.json())
            .then(data => {
                const liveNews = data.filter((item: MarketEvent) => item.id.startsWith('live'));
                setNews(liveNews);
            })
            .catch(err => console.error("Gagal memuat ticker berita", err));
            
        // Update setiap 2 menit (120000 ms) sesuai permintaan dosen
        const interval = setInterval(() => {
             fetch('http://localhost:8000/api/market-events')
                .then(res => res.json())
                .then(data => setNews(data.filter((item: MarketEvent) => item.id.startsWith('live'))));
        }, 120000);
        
        return () => clearInterval(interval);
    }, []);

    if (news.length === 0) return null;

    return (
        <div className="fixed bottom-0 left-0 w-full bg-[#040812] border-t border-slate-800 text-slate-300 z-[100] flex items-center h-8">
            <div className="bg-cyan-600 text-white px-3 h-full flex items-center font-bold text-[10px] tracking-widest uppercase shrink-0 z-10 shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
                LIVE MARKET
            </div>
            
            <div className="flex-1 overflow-hidden relative h-full flex items-center">
                <style dangerouslySetInnerHTML={{__html: `
                    @keyframes ticker {
                        0% { transform: translateX(100vw); }
                        100% { transform: translateX(-100%); }
                    }
                    .animate-ticker {
                        display: inline-flex;
                        white-space: nowrap;
                        animation: ticker 35s linear infinite;
                    }
                    .animate-ticker:hover {
                        animation-play-state: paused;
                    }
                `}} />
                
                <div className="animate-ticker text-[10px] font-mono uppercase tracking-wide cursor-pointer">
                    {news.map((item) => (
                        <span key={item.id} className="mx-6 flex items-center">
                            <span className="text-slate-500 mr-2">[{item.date}]</span>
                            <span className="font-semibold text-slate-200">{item.title}</span>
                            {item.sentiment < -0.2 ? (
                                <span className="ml-2 text-rose-400 font-bold bg-rose-950/50 px-1.5 rounded">▼ {item.sentiment}</span>
                            ) : item.sentiment > 0.2 ? (
                                <span className="ml-2 text-emerald-400 font-bold bg-emerald-950/50 px-1.5 rounded">▲ {item.sentiment}</span>
                            ) : (
                                <span className="ml-2 text-slate-400 font-bold bg-slate-800 px-1.5 rounded">■ {item.sentiment}</span>
                            )}
                            <span className="mx-4 text-slate-700">|</span>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}