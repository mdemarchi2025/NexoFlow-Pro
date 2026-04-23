'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet-draw';

// Corrige o problema do ícone padrão do Leaflet com o Webpack
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
  iconUrl: require('leaflet/dist/images/marker-icon.png').default,
  shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
});

const InteractiveMap = () => {
    const mapRef = useRef<L.Map | null>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const onCreated = (e: any) => {
        const { layerType, layer } = e;
        if (layerType === 'polygon') {
            const latlngs = layer.getLatLngs()[0];
            console.log('Coordenadas do Polígono:', latlngs);
            // Aqui você pode salvar as coordenadas no estado do formulário
        }
        if (layerType === 'circle') {
             console.log('Coordenadas do Círculo:', e.layer.getLatLng(), 'Raio:', e.layer.getRadius());
        }
    }
    
    useEffect(() => {
        if (isClient && mapContainerRef.current && !mapRef.current) {
            const map = L.map(mapContainerRef.current).setView([-23.55052, -46.633308], 13);
            mapRef.current = map;

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            const drawnItems = new L.FeatureGroup();
            map.addLayer(drawnItems);
            
            const drawControl = new L.Control.Draw({
                position: 'topright',
                draw: {
                    rectangle: false,
                    polyline: false,
                    marker: false,
                    circlemarker: false,
                },
                edit: {
                    featureGroup: drawnItems,
                    edit: false,
                    remove: true
                }
            });
            map.addControl(drawControl);
            
            map.on(L.Draw.Event.CREATED, onCreated);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, [isClient]);

  if (!isClient) {
    return <div className="w-full h-full bg-muted flex items-center justify-center"><p>Carregando mapa...</p></div>;
  }

  return <div ref={mapContainerRef} style={{ height: '100%', width: '100%', zIndex: 0 }} />;
};

export default InteractiveMap;
