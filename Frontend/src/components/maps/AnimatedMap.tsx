'use client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';

// 1. Memperbaiki icon default Leaflet di Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const transitIcon = new L.DivIcon({
  className: 'custom-transit-icon',
  html: '<div style="background-color: #eab308; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #1e293b; box-shadow: 0 0 10px #eab308;"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

// 🎯 2. KAMUS DATA PRESISI PIS (ANTI-NABRAK DARATAN)
const ROUTES_DATA: Record<string, any> = {
  "Middle East -> Cilacap (IDN)": {
    origin: { coord: [26.6, 50.1], name: "Ras Tanura (Saudi Arabia)" },
    dest: { coord: [-7.74, 109.0], name: "RU IV Cilacap (Indonesia)" },
    transits: [
      { coord: [26.2, 56.3], name: "Strait of Hormuz" },
      { coord: [-6.4, 105.1], name: "Sunda Strait" }
    ],
    // Navigasi presisi memutar Teluk Persia, Samudra Hindia, masuk Selat Sunda, lalu menyusuri selatan Jawa
    path: [
      [26.6, 50.1], [26.2, 56.3], [20.0, 60.0], [8.0, 75.0], [5.0, 85.0], 
      [-1.0, 95.0], [-6.4, 105.1], [-8.0, 107.0], [-7.74, 109.0]
    ]
  },
  "West Africa -> Balikpapan (IDN)": {
    origin: { coord: [4.4, 7.1], name: "Bonny Terminal (Nigeria)" },
    dest: { coord: [-1.2, 116.8], name: "RU V Balikpapan (Indonesia)" },
    transits: [
      { coord: [-35.5, 19.5], name: "Cape of Good Hope" },
      { coord: [-8.8, 115.8], name: "Lombok Strait" }
    ],
    // Memutar Afrika Selatan, menembus Selat Lombok, lalu naik ke Selat Makassar
    path: [
      [4.4, 7.1], [0.0, 3.0], [-20.0, 5.0], [-35.5, 19.5], [-35.0, 40.0], 
      [-30.0, 80.0], [-15.0, 110.0], [-8.8, 115.8], [-4.0, 118.0], [-1.2, 116.8]
    ]
  },
  "Bontang (IDN) -> Yokohama (JPN)": {
    origin: { coord: [0.1, 117.4], name: "Badak LNG, Bontang (Indonesia)" },
    dest: { coord: [35.4, 139.6], name: "Yokohama Port (Japan)" },
    transits: [
      { coord: [4.5, 119.5], name: "Celebes Sea" },
      { coord: [15.0, 126.0], name: "Philippine Sea" }
    ],
    // Rute laut lepas lurus ke utara
    path: [[0.1, 117.4], [2.0, 118.5], [4.5, 119.5], [15.0, 126.0], [25.0, 132.0], [33.0, 137.0], [35.4, 139.6]]
  },
  "Singapore -> Jakarta (IDN)": {
    origin: { coord: [1.2, 103.8], name: "Singapore Bunkering Hub" },
    dest: { coord: [-6.1, 106.8], name: "Tanjung Priok / Plumpang" },
    transits: [
      { coord: [-2.0, 105.2], name: "Bangka Strait" }
    ],
    // Berbelok halus menghindari kepulauan Riau dan Sumatra
    path: [[1.2, 103.8], [1.1, 104.2], [0.5, 104.5], [-2.0, 105.2], [-4.5, 106.2], [-5.5, 106.7], [-6.1, 106.8]]
  },
  "Dumai (IDN) -> Jakarta (IDN)": {
    origin: { coord: [1.6, 101.4], name: "RU II Dumai (Sumatra)" },
    dest: { coord: [-6.1, 106.8], name: "Tanjung Priok / Plumpang" },
    transits: [
      { coord: [1.3, 103.2], name: "Malacca Strait" }
    ],
    // Menyusuri Selat Malaka, turun ke Selat Bangka
    path: [[1.6, 101.4], [1.8, 102.0], [1.3, 103.2], [1.1, 104.2], [0.5, 104.5], [-2.0, 105.2], [-4.5, 106.2], [-5.5, 106.7], [-6.1, 106.8]]
  },
  "Balikpapan (IDN) -> Surabaya (IDN)": {
    origin: { coord: [-1.2, 116.8], name: "RU V Balikpapan (Kalimantan)" },
    dest: { coord: [-7.1, 112.7], name: "Tanjung Perak (East Java)" },
    transits: [
      { coord: [-4.5, 116.2], name: "Makassar Strait" }
    ],
    // Turun melintasi Selat Makassar menghindari pulau-pulau kecil, masuk laut Jawa
    path: [[-1.2, 116.8], [-2.5, 116.7], [-4.5, 116.2], [-6.0, 114.5], [-6.8, 113.2], [-7.1, 112.7]]
  },
  "Balikpapan (IDN) -> Samarinda (IDN)": {
    origin: { coord: [-1.2, 116.8], name: "RU V Balikpapan" },
    dest: { coord: [-0.58, 117.14], name: "Samarinda Port" },
    transits: [
      { coord: [-0.85, 117.25], name: "Mahakam River Delta" }
    ],
    // Masuk muara Delta Mahakam lalu ke hulu
    path: [[-1.2, 116.8], [-1.0, 117.0], [-0.85, 117.25], [-0.7, 117.2], [-0.58, 117.14]]
  }
};

// 3. Komponen Penggerak Kamera Peta
function MapUpdater({ coordinates }: { coordinates: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (coordinates && coordinates.length > 0 && map) {
      // Pastikan Map sudah ready sebelum melakukan operasi
      map.whenReady(() => {
        const bounds = L.latLngBounds(coordinates);
        map.flyToBounds(bounds, { padding: [80, 80], duration: 1.5 });
      });
    }
  }, [coordinates, map]);
  return null;
}

// 4. Komponen Utama
export default function AnimatedMap({ route = 'Middle East -> Cilacap (IDN)' }: { route?: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const activeRouteData = ROUTES_DATA[route] || ROUTES_DATA["Middle East -> Cilacap (IDN)"];
  const allRouteNames = Object.keys(ROUTES_DATA);

  const worldBounds = L.latLngBounds([-90, -180], [90, 180]);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden relative bg-[#040812]">
      {/* 🎯 KUNCI PERBAIKAN: Menambahkan 'key' unik agar Leaflet map dire-render ulang ketika rute berubah ekstrem, menghindari pane null pointer */}
      <MapContainer 
        key={`map-container-${route}`}
        center={[-2, 115]} 
        zoom={4} 
        minZoom={2} 
        maxBounds={worldBounds} 
        maxBoundsViscosity={1.0} 
        style={{ height: '100%', width: '100%', background: '#040812' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; CARTO'
          noWrap={true}
        />
        
        {allRouteNames.map((routeName) => {
          if (routeName === route) return null;
          return (
            <Polyline 
              key={`bg-${routeName}`}
              positions={ROUTES_DATA[routeName].path} 
              pathOptions={{ color: '#334155', weight: 1.5, opacity: 0.4 }} 
            />
          );
        })}

        <Polyline 
          key={`active-path-${route}`}
          positions={activeRouteData.path} 
          pathOptions={{ color: '#06b6d4', weight: 4, dashArray: '10, 10', opacity: 1 }} 
          className="animate-pulse"
        />

        <Marker key={`origin-${route}`} position={activeRouteData.origin.coord}>
          <Popup className="font-mono text-xs"><b>ORIGIN:</b><br/>{activeRouteData.origin.name}</Popup>
        </Marker>

        <Marker key={`dest-${route}`} position={activeRouteData.dest.coord}>
          <Popup className="font-mono text-xs"><b>DESTINATION:</b><br/>{activeRouteData.dest.name}</Popup>
        </Marker>

        {activeRouteData.transits.map((transit: any, index: number) => (
          <Marker key={`transit-${route}-${index}`} position={transit.coord} icon={transitIcon}>
            <Popup className="font-mono text-xs"><b>TRANSIT POINT:</b><br/>{transit.name}</Popup>
          </Marker>
        ))}

        <MapUpdater coordinates={activeRouteData.path} />
      </MapContainer>

      {/* Label Overlay */}
      <div className="absolute top-4 right-4 z-[400] bg-[#0a0f1c]/80 border border-slate-700 px-3 py-1.5 rounded flex items-center gap-2 backdrop-blur-md shadow-lg shadow-black">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
        <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest">{route}</span>
      </div>
    </div>
  );
}