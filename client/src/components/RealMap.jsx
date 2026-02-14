import React, { useEffect, useRef } from 'react';

export default function RealMap({ reports, onReportSelect }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.L && !mapInstanceRef.current) {
      // Initialize map
      mapInstanceRef.current = window.L.map(mapRef.current).setView([40.7128, -74.0060], 12);
      
      // Add tile layer
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    }
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && reports.length > 0) {
      // Clear existing markers
      mapInstanceRef.current.eachLayer(layer => {
        if (layer.options && layer.options.isMarker) {
          mapInstanceRef.current.removeLayer(layer);
        }
      });

      // Add markers for reports
      reports.forEach(report => {
        if (report.location) {
          const marker = window.L.marker([report.location.lat, report.location.lng], { isMarker: true })
            .addTo(mapInstanceRef.current);
          
          marker.bindPopup(`
            <div>
              <h4>${report.title}</h4>
              <p>${report.description}</p>
              <small>Priority: ${report.priority}</small>
            </div>
          `);
          
          marker.on('click', () => onReportSelect(report));
        }
      });

      // Fit map to show all markers
      if (reports.length > 0) {
        const group = new window.L.featureGroup(
          reports.filter(r => r.location).map(r => 
            window.L.marker([r.location.lat, r.location.lng])
          )
        );
        mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }, [reports, onReportSelect]);

  return <div ref={mapRef} style={{ height: '400px', width: '100%', borderRadius: '12px' }} />;
}