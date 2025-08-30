import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Loader } from '@googlemaps/js-api-loader';

interface MapProps {
  center: { lat: number; lng: number };
  zoom: number;
  markers?: Array<{
    id: string;
    position: { lat: number; lng: number };
    title?: string;
    info?: string;
  }>;
  onMapClick?: (event: google.maps.MapMouseEvent) => void;
  className?: string;
}

const MapComponent: React.FC<MapProps> = ({
  center,
  zoom,
  markers = [],
  onMapClick,
  className = "w-full h-96"
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markersArray, setMarkersArray] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    if (mapRef.current && !map) {
      const newMap = new google.maps.Map(mapRef.current, {
        center,
        zoom,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
      });

      if (onMapClick) {
        newMap.addListener('click', onMapClick);
      }

      setMap(newMap);
    }
  }, [center, zoom, onMapClick, map]);

  useEffect(() => {
    if (map) {
      // Clear existing markers
      markersArray.forEach(marker => marker.setMap(null));
      
      // Add new markers
      const newMarkers = markers.map(markerData => {
        const marker = new google.maps.Marker({
          position: markerData.position,
          map,
          title: markerData.title,
        });

        if (markerData.info) {
          const infoWindow = new google.maps.InfoWindow({
            content: markerData.info,
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });
        }

        return marker;
      });

      setMarkersArray(newMarkers);
    }
  }, [map, markers]);

  useEffect(() => {
    if (map) {
      map.setCenter(center);
      map.setZoom(zoom);
    }
  }, [map, center, zoom]);

  return <div ref={mapRef} className={className} />;
};

const render = (status: Status) => {
  switch (status) {
    case Status.LOADING:
      return <div className="flex items-center justify-center h-96 bg-gray-100">Loading Maps...</div>;
    case Status.FAILURE:
      return <div className="flex items-center justify-center h-96 bg-red-100 text-red-600">Error loading Maps</div>;
    case Status.SUCCESS:
      return <MapComponent />;
  }
};

interface GoogleMapProps extends MapProps {
  apiKey: string;
}

const GoogleMap: React.FC<GoogleMapProps> = ({ apiKey, ...mapProps }) => {
  return (
    <Wrapper apiKey={apiKey} render={render}>
      <MapComponent {...mapProps} />
    </Wrapper>
  );
};

export default GoogleMap;

