'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Property } from '@/types';

interface PropertiesAllMapProps {
  properties: Property[];
}

const DEFAULT_CENTER: [number, number] = [33.8938, 35.5018]; // Beirut

function formatShortPrice(price: number): string {
  if (price >= 1_000_000) {
    return `$${(price / 1_000_000).toFixed(price % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (price >= 1_000) {
    return `$${Math.round(price / 1_000)}k`;
  }
  return `$${price.toLocaleString()}`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default function PropertiesAllMap({ properties }: PropertiesAllMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 10,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const pinned = properties.filter(
      (p) =>
        typeof p.latitude === 'number' &&
        typeof p.longitude === 'number' &&
        !Number.isNaN(p.latitude) &&
        !Number.isNaN(p.longitude)
    );

    if (pinned.length === 0) {
      map.setView(DEFAULT_CENTER, 9);
      return;
    }

    const bounds: [number, number][] = [];

    for (const prop of pinned) {
      const lat = prop.latitude!;
      const lng = prop.longitude!;
      bounds.push([lat, lng]);

      const priceLabel = formatShortPrice(Number(prop.price));
      const icon = L.divIcon({
        className: 'prime-price-pin',
        html: `<div style="
          background:#059669;
          color:#ffffff;
          font-weight:700;
          font-size:12px;
          padding:4px 9px;
          border-radius:9999px;
          border:2px solid #ffffff;
          box-shadow:0 3px 10px rgba(0,0,0,0.28);
          white-space:nowrap;
          display:inline-block;
        ">${escapeHtml(priceLabel)}</div>`,
        iconSize: [70, 28],
        iconAnchor: [35, 14],
      });

      const imgSrc = prop.image_url || prop.image || '';
      const locationText = [prop.city, prop.district, prop.muhafaza]
        .filter(Boolean)
        .join(', ');

      const popupHtml = `
        <div style="width:230px;font-family:system-ui,-apple-system,sans-serif;">
          ${
            imgSrc
              ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(
                  prop.title
                )}" style="width:100%;height:115px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />`
              : ''
          }
          <div style="font-size:11px;font-weight:700;color:#059669;text-transform:uppercase;">
            ${escapeHtml(prop.category)} • ${escapeHtml(prop.id)}
          </div>
          <div style="font-size:14px;font-weight:700;color:#0f172a;margin:2px 0;">
            ${escapeHtml(prop.title)}
          </div>
          <div style="font-size:15px;font-weight:800;color:#059669;margin-bottom:4px;">
            $${Number(prop.price).toLocaleString()}
          </div>
          <div style="font-size:12px;color:#475569;margin-bottom:6px;">
            ${escapeHtml(locationText || prop.city)}
          </div>
          <div style="font-size:11px;color:#64748b;margin-bottom:10px;">
            ${prop.bedrooms} Beds • ${prop.bathrooms} Baths • ${prop.area} m²
          </div>
          <a href="/properties/${encodeURIComponent(prop.id)}" style="
            display:block;
            text-align:center;
            background:#0f172a;
            color:#ffffff;
            text-decoration:none;
            font-size:12px;
            font-weight:600;
            padding:7px 10px;
            border-radius:8px;
          ">View Property Details</a>
        </div>
      `;

      L.marker([lat, lng], { icon }).addTo(group).bindPopup(popupHtml, {
        maxWidth: 260,
      });
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    } else {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [properties]);

  const pinnedCount = properties.filter(
    (p) =>
      typeof p.latitude === 'number' &&
      typeof p.longitude === 'number' &&
      !Number.isNaN(p.latitude) &&
      !Number.isNaN(p.longitude)
  ).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white px-4 py-2.5 rounded-xl border border-slate-200">
        <span>
          Showing <strong className="text-slate-900">{pinnedCount}</strong> of{' '}
          <strong className="text-slate-900">{properties.length}</strong> filtered properties
          with GPS map pins
        </span>
        {pinnedCount < properties.length && (
          <span className="text-amber-700">
            ({properties.length - pinnedCount} listing(s) do not have GPS coordinates pinned yet)
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className="w-full h-[560px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm z-0"
      />
    </div>
  );
}