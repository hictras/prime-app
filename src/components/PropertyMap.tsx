'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface PropertyMapProps {
  latitude: number | null;
  longitude: number | null;
  interactive?: boolean;
  onChange?: (lat: number, lng: number) => void;
  heightClass?: string;
}

const DEFAULT_CENTER: [number, number] = [33.8938, 35.5018]; // Beirut

export default function PropertyMap({
  latitude,
  longitude,
  interactive = false,
  onChange,
  heightClass = 'h-72',
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const hasCoords =
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      !Number.isNaN(latitude) &&
      !Number.isNaN(longitude);

    const initialCenter: [number, number] = hasCoords
      ? [latitude, longitude]
      : DEFAULT_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: hasCoords ? 15 : 11,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const placePin = (lat: number, lng: number) => {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.circleMarker([lat, lng], {
          radius: 10,
          color: '#065f46',
          weight: 3,
          fillColor: '#10b981',
          fillOpacity: 0.9,
        }).addTo(map);
      }
    };

    if (hasCoords) {
      placePin(latitude, longitude);
    }

    if (interactive) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        placePin(lat, lng);
        onChange?.(lat, lng);
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      !Number.isNaN(latitude) &&
      !Number.isNaN(longitude)
    ) {
      if (markerRef.current) {
        markerRef.current.setLatLng([latitude, longitude]);
      } else {
        markerRef.current = L.circleMarker([latitude, longitude], {
          radius: 10,
          color: '#065f46',
          weight: 3,
          fillColor: '#10b981',
          fillOpacity: 0.9,
        }).addTo(map);
      }
      map.setView([latitude, longitude], Math.max(map.getZoom(), 15));
    }
  }, [latitude, longitude]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-300 z-0`}
    />
  );
}