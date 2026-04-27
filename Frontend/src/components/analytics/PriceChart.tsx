'use client';
import * as d3 from 'd3';
import { useEffect, useRef } from 'react';

export default function PriceChart({ basePrice = 620 }: { basePrice?: number }) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Membersihkan grafik lama sebelum me-render ulang
    d3.select(chartRef.current).selectAll('*').remove();

    // Membuat data simulasi prediksi 30 hari berdasarkan basePrice
    const data = Array.from({ length: 30 }, (_, i) => ({
      day: i,
      // Rumus fluktuasi harga simulasi
      price: basePrice + (Math.sin(i * 0.8) * 12) + (Math.random() * 8 - 4)
    }));

    // Konfigurasi Dimensi
    const margin = { top: 10, right: 10, bottom: 20, left: 35 };
    const width = chartRef.current.clientWidth - margin.left - margin.right;
    const height = chartRef.current.clientHeight - margin.top - margin.bottom;

    // Inisialisasi SVG
    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Skala X & Y
    const x = d3.scaleLinear().domain([0, 29]).range([0, width]);
    const y = d3.scaleLinear()
      .domain([d3.min(data, d => d.price)! - 5, d3.max(data, d => d.price)! + 5])
      .range([height, 0]);

    // Generator Area (Bagian bawah grafik yang bergradien)
    const area = d3.area<{day: number, price: number}>()
      .x(d => x(d.day))
      .y0(height)
      .y1(d => y(d.price))
      .curve(d3.curveMonotoneX); // Membuat garisnya melengkung mulus

    // Generator Garis Utama
    const line = d3.line<{day: number, price: number}>()
      .x(d => x(d.day))
      .y(d => y(d.price))
      .curve(d3.curveMonotoneX);

    // Definisi Gradien Warna
    const defs = svg.append("defs");
    const gradient = defs.append("linearGradient")
      .attr("id", "area-gradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");

    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#06b6d4").attr("stop-opacity", 0.4);
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "#06b6d4").attr("stop-opacity", 0.0);

    // Menggambar Area
    svg.append("path")
      .datum(data)
      .attr("fill", "url(#area-gradient)")
      .attr("d", area);

    // Menggambar Garis
    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#22d3ee")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Menambahkan Axis X (Hari)
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d => `D-${d}`))
      .attr("color", "#475569")
      .style("font-family", "monospace")
      .style("font-size", "9px")
      .select(".domain").remove(); // Menghilangkan garis sumbu kaku

    // Menambahkan Axis Y (Harga)
    svg.append("g")
      .call(d3.axisLeft(y).ticks(4).tickFormat(d => `$${d}`))
      .attr("color", "#475569")
      .style("font-family", "monospace")
      .style("font-size", "9px")
      .select(".domain").remove();

  }, [basePrice]); // Grafik akan dirender ulang setiap harga dari backend berubah

  return (
    <div className="w-full h-full flex flex-col">
      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-2">30-Day Bunker Price Forecast</span>
      <div ref={chartRef} className="flex-1 w-full min-h-[120px]" />
    </div>
  );
}