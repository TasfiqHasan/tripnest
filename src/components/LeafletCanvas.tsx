'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Destination } from '@/types';
import { useLocation } from '@/context/LocationContext';

interface LeafletCanvasProps {
  destinations: Destination[];
  selectedId?: number;
  onSelect?: (dest: Destination) => void;
  showRoute?: boolean;
  heightClass?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Beach: '#0ea5e9',
  Hills: '#10b981',
  Natural: '#16a34a',
  Historical: '#d97706',
  Adventure: '#e11d48',
  Religious: '#8b5cf6',
  Cultural: '#ec4899'
};

export default function LeafletCanvas({
  destinations,
  selectedId,
  onSelect,
  showRoute = false,
  heightClass = 'h-[420px] sm:h-[480px]'
}: LeafletCanvasProps) {
  const { userLocation } = useLocation();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [23.685, 90.3563],
      zoom: 7,
      scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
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

    if (destinations.length === 0) return;

    const bounds: L.LatLngExpression[] = [];

    if (showRoute && destinations.length > 1) {
      const routeCoords: L.LatLngExpression[] = destinations.map(d => [d.lat, d.lng]);
      L.polyline(routeCoords, {
        color: '#059669',
        weight: 3,
        dashArray: '6, 6',
        opacity: 0.85
      }).addTo(group);
    }

    destinations.forEach((dest, idx) => {
      const isSelected = dest.destination_id === selectedId;
      const color = isSelected ? '#f59e0b' : (CATEGORY_COLORS[dest.category] || '#10b981');
      const size = isSelected ? 34 : 26;

      const iconHtml = showRoute
        ? `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:11px;font-weight:800;">${idx + 1}</div>`
        : `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:7px;height:7px;border-radius:9999px;background:#ffffff;"></div></div>`;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'tripnest-leaflet-pin',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });

      const marker = L.marker([dest.lat, dest.lng], { icon: customIcon }).addTo(group);
      marker.bindTooltip(
        `<div style="font-weight:700;font-size:12px;">${dest.destination_name}</div><div style="font-size:10px;color:#059669;">${dest.district_name} • ${dest.category}</div>`,
        { direction: 'top', offset: [0, -10] }
      );

      marker.on('click', () => {
        if (onSelect) onSelect(dest);
      });

      bounds.push([dest.lat, dest.lng]);
    });

    // Render User's Live/Selected Origin Pin
    const userPinIcon = L.divIcon({
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(37,99,235,0.28);"></div>`,
      className: 'tripnest-user-pin',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userPinIcon }).addTo(group);
    userMarker.bindTooltip(
      `<div style="font-weight:700;font-size:11px;color:#2563eb;">📍 ${userLocation.name} (${userLocation.source === 'gps' ? 'Live GPS' : 'Origin'})</div>`,
      { direction: 'top', offset: [0, -8] }
    );

    if (destinations.length === 1) {
      map.setView([destinations[0].lat, destinations[0].lng], 11, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds as L.LatLngBoundsExpression, { padding: [36, 36], maxZoom: 10 });
    }
  }, [destinations, selectedId, showRoute, onSelect, userLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-emerald-500/20 shadow-inner bg-zinc-100 dark:bg-zinc-900`}
    />
  );
}
