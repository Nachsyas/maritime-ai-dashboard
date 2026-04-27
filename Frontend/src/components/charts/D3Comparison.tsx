'use client';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';

interface D3ComparisonProps {
  data: any[];
  isLoading: boolean;
  activeMetric: 'VLSFO' | 'BDI' | 'IDR';
}

export default function D3Comparison({ data, isLoading, activeMetric }: D3ComparisonProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drawChart = () => {
      if (!chartRef.current || data.length === 0) return;
      
      d3.select(chartRef.current).selectAll('*').remove();

      const isMobile = window.innerWidth < 768;
      const margin = { top: 10, right: isMobile ? 20 : 40, bottom: 30, left: isMobile ? 40 : 50 };
      const width = chartRef.current.clientWidth - margin.left - margin.right;
      const height = chartRef.current.clientHeight - margin.top - margin.bottom;

      const container = d3.select(chartRef.current).style('position', 'relative');

      const svg = container.append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .style('overflow', 'hidden')
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const ohlcData = data.map((d, i, arr) => {
        let close = 0;
        let volatilityFactor = 0;

        if (activeMetric === 'VLSFO') {
           close = d.fuelPrice;
           volatilityFactor = 0.015; 
        } else if (activeMetric === 'BDI') {
           close = d.bdiIndex;
           volatilityFactor = 0.02;  
        } else if (activeMetric === 'IDR') {
           close = d.idrRate;
           volatilityFactor = 0.005; 
        }

        let open = close;
        if (i > 0) {
            if (activeMetric === 'VLSFO') open = arr[i - 1].fuelPrice;
            else if (activeMetric === 'BDI') open = arr[i - 1].bdiIndex;
            else if (activeMetric === 'IDR') open = arr[i - 1].idrRate;
        }

        const isBullish = close >= open;
        const volatility = close * volatilityFactor;
        
        const high = Math.max(open, close) + (Math.random() * volatility);
        const low = Math.min(open, close) - (Math.random() * volatility);
        
        return { 
           date: new Date(d.date), 
           open, high, low, close, 
           isBullish, 
           isForecast: d.isForecast 
        };
      });

      const x = d3.scaleBand()
        .domain(ohlcData.map(d => d.date.toISOString()))
        .range([0, width])
        .padding(0.2);

      const yDomainMin = d3.min(ohlcData, d => d.low)!;
      const yDomainMax = d3.max(ohlcData, d => d.high)!;
      
      const y = d3.scaleLinear()
        .domain([yDomainMin - (yDomainMin * 0.01), yDomainMax + (yDomainMax * 0.01)])
        .range([height, 0]);

      const tickFilter = Math.ceil(ohlcData.length / (isMobile ? 5 : 10)); 
      
      svg.append('g').attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x)
           .tickValues(x.domain().filter((_, i) => !(i % tickFilter)))
           .tickFormat(d => new Date(d).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }))
        )
        .attr('color', '#64748b').selectAll('text').attr('font-family', 'monospace').attr('font-size', isMobile ? '8px' : '9px');

      svg.append('g')
        .call(d3.axisLeft(y).ticks(6).tickFormat(d => {
            if (activeMetric === 'IDR') return `Rp${(d as number / 1000).toFixed(0)}k`; 
            if (activeMetric === 'BDI') return `${Math.round(d as number)}`;
            return `$${d}`;
        }))
        .attr('color', '#64748b').selectAll('text').attr('font-family', 'monospace').attr('font-size', isMobile ? '8px' : '9px');

      svg.append('g').attr('class', 'grid')
         .call(d3.axisLeft(y).ticks(6).tickSize(-width).tickFormat(() => '') as any)
         .selectAll('line').attr('stroke', '#1e293b').attr('stroke-dasharray', '3,3');

      const firstForecastIndex = ohlcData.findIndex(d => d.isForecast);
      if (firstForecastIndex !== -1) {
        const splitX = x(ohlcData[firstForecastIndex].date.toISOString()) || 0;
        
        svg.append('rect').attr('x', splitX).attr('y', 0).attr('width', width - splitX).attr('height', height).attr('fill', '#0ea5e9').attr('opacity', 0.05);
        svg.append('line').attr('x1', splitX).attr('x2', splitX).attr('y1', 0).attr('y2', height).attr('stroke', '#cbd5e1').attr('stroke-dasharray', '5,5');
        
        svg.append('text').attr('x', splitX + 5).attr('y', height - 10).text(isMobile ? 'TODAY' : 'TODAY (LIVE)')
           .style('font-size', '9px').style('fill', '#cbd5e1').style('font-family', 'monospace').style('font-weight', 'bold');
      }

      const candles = svg.selectAll('g.candle').data(ohlcData).enter().append('g');

      const getBullColor = () => {
         if (activeMetric === 'BDI') return '#10b981'; 
         if (activeMetric === 'IDR') return '#a855f7'; 
         return '#06b6d4'; 
      };
      
      const getBearColor = () => '#f43f5e'; 

      candles.append('line')
        .attr('x1', d => (x(d.date.toISOString()) || 0) + x.bandwidth() / 2)
        .attr('x2', d => (x(d.date.toISOString()) || 0) + x.bandwidth() / 2)
        .attr('y1', d => y(d.high))
        .attr('y2', d => y(d.low))
        .attr('stroke', d => d.isBullish ? getBullColor() : getBearColor())
        .attr('stroke-width', isMobile ? 1 : 1.5)
        .attr('opacity', d => d.isForecast ? 0.7 : 1);

      candles.append('rect')
        .attr('x', d => x(d.date.toISOString()) || 0)
        .attr('y', d => y(Math.max(d.open, d.close)))
        .attr('width', x.bandwidth())
        .attr('height', d => Math.max(1, Math.abs(y(d.open) - y(d.close)))) 
        .attr('fill', d => d.isBullish ? getBullColor() : getBearColor())
        .attr('opacity', d => d.isForecast ? 0.6 : 1);

    };

    drawChart();
    window.addEventListener('resize', drawChart);
    return () => window.removeEventListener('resize', drawChart);
  }, [data, activeMetric]); 

  return (
    <div className="w-full h-full flex flex-col relative">
      {isLoading && (
           <div className="absolute top-2 left-2 z-10">
               <span className="text-[9px] text-amber-400 border border-amber-800 px-2 py-1.5 rounded flex items-center gap-1 animate-pulse font-mono tracking-widest uppercase bg-[#040812]">
                 <div className="w-1.5 h-1.5 bg-amber-400 rounded-full"></div> Calculating
               </span>
           </div>
      )}
      <div ref={chartRef} className="flex-1 w-full relative border border-slate-800/30 rounded-xl bg-black/20 overflow-hidden"></div>
    </div>
  );
}