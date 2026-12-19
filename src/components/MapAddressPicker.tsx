import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, Search } from 'lucide-react';

interface MapAddressPickerProps {
  address: string;
  lat: number;
  lng: number;
  onChange: (next: { address: string; lat: number; lng: number }) => void;
}

const PRESETS = [
  { label: 'Saidapet', address: '42 Anna Salai, Saidapet, Chennai 600015', lat: 13.0213, lng: 80.2231 },
  { label: 'Adyar', address: '18 Sardar Patel Rd, Adyar, Chennai 600020', lat: 13.0067, lng: 80.257 },
  { label: 'T. Nagar', address: '105 Usman Rd, T. Nagar, Chennai 600017', lat: 13.0418, lng: 80.2341 },
  { label: 'Velachery', address: '64 Velachery Main Rd, Chennai 600042', lat: 12.9784, lng: 80.218 },
];

export const MapAddressPicker: React.FC<MapAddressPickerProps> = ({
  address,
  lat,
  lng,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 10,
      color: '#0369a1',
      weight: 3,
      fillColor: '#38bdf8',
      fillOpacity: 0.9,
    }).addTo(map);

    map.on('click', async (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(5));
      const nextLng = Number(e.latlng.lng.toFixed(5));
      marker.setLatLng([nextLat, nextLng]);
      let nextAddress = `Pinned Location (${nextLat}, ${nextLng})`;
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${nextLat}&lon=${nextLng}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.display_name) {
            nextAddress = String(data.display_name).slice(0, 220);
          }
        }
      } catch {
        // Fallback stays coordinates label
      }
      onChange({ address: nextAddress, lat: nextLat, lng: nextLng });
    });

    mapRef.current = map;
    markerRef.current = marker;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync marker position when preset / search updates coords
  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng], 14, { animate: true });
    }
  }, [lat, lng]);

  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchError('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`
      );
      if (!res.ok) throw new Error('Geocoding service unavailable.');
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setSearchError('No matching street found. Try clicking the map directly.');
        return;
      }
      const match = data[0];
      onChange({
        address: String(match.display_name || q).slice(0, 220),
        lat: Number(Number(match.lat).toFixed(5)),
        lng: Number(Number(match.lon).toFixed(5)),
      });
    } catch {
      setSearchError('Could not reach OpenStreetMap search. Click map to pin manually.');
    } finally {
      setSearching(false);
    }
  };

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setSearchError('Geolocation is unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        onChange({
          address: `Current GPS (${nextLat}, ${nextLng})`,
          lat: nextLat,
          lng: nextLng,
        });
      },
      () => {
        setSearchError('Location access denied. Select a preset or click on the map.');
      }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search street, area, or PIN code"
            className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="px-3 h-10 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          {searching ? 'Finding...' : 'Find'}
        </button>
        <button
          type="button"
          onClick={handleLocate}
          title="Use current GPS"
          className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange({ address: p.address, lat: p.lat, lng: p.lng })}
            className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-sky-100 dark:hover:bg-sky-900/40 hover:text-sky-800 dark:hover:text-sky-300 transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-48">
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {searchError && <p className="text-xs text-amber-700 dark:text-amber-400">{searchError}</p>}

      <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
        <MapPin className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-900 dark:text-slate-100 break-words">{address}</p>
          <p className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">
            {lat.toFixed(5)}, {lng.toFixed(5)} · OpenStreetMap (Free Tier)
          </p>
        </div>
      </div>
    </div>
  );
};
