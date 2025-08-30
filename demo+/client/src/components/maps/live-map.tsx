import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Minus, MapPin } from "lucide-react";

export default function LiveMap() {
  // This is a simplified map component. In a real implementation, 
  // you would integrate with Google Maps, Leaflet, or another mapping service
  
  const mockRides = [
    { id: 1, x: 25, y: 20 },
    { id: 2, x: 70, y: 60 },
    { id: 3, x: 45, y: 40 },
  ];

  const mockRoutes = [
    { id: 1, x1: 25, y1: 30, x2: 45, y2: 15, rotation: 15 },
    { id: 2, x1: 45, y1: 50, x2: 25, y2: -20, rotation: -20 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="mr-2 text-primary" size={20} />
          Live Rides Map
        </CardTitle>
        <p className="text-sm text-muted-foreground">Real-time ride locations</p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="map-container h-64 relative bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          
          {/* Map pins for active rides */}
          {mockRides.map((ride) => (
            <div
              key={ride.id}
              className="map-pin absolute animate-pulse"
              style={{ 
                top: `${ride.y}%`, 
                left: `${ride.x}%`,
                transform: 'translate(-50%, -50%)'
              }}
              data-testid={`map-pin-${ride.id}`}
            />
          ))}
          
          {/* Route lines */}
          {mockRoutes.map((route) => (
            <div
              key={route.id}
              className="ride-route absolute"
              style={{
                top: `${route.y1}%`,
                left: `${route.x1}%`,
                width: `${route.x2}%`,
                transform: `rotate(${route.rotation}deg)`,
              }}
              data-testid={`route-${route.id}`}
            />
          ))}
          
          {/* Map overlay controls */}
          <div className="absolute top-4 right-4 bg-card rounded-lg shadow-lg border border-border p-1 space-y-1">
            <Button
              variant="ghost"
              size="sm" 
              className="w-8 h-8 p-0 hover:bg-muted"
              data-testid="button-map-zoom-in"
            >
              <Plus size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-8 h-8 p-0 hover:bg-muted"
              data-testid="button-map-zoom-out"
            >
              <Minus size={14} />
            </Button>
          </div>
          
          {/* Map legend */}
          <div className="absolute bottom-4 left-4 bg-card rounded-lg shadow-lg border border-border p-3">
            <div className="flex items-center space-x-2 text-xs">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <span className="text-muted-foreground" data-testid="text-map-legend">
                Active Rides
              </span>
            </div>
          </div>

          {/* Centered message for map integration */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-card/80 backdrop-blur-sm rounded-lg border border-border p-4 text-center max-w-sm">
              <MapPin className="mx-auto mb-2 text-primary" size={24} />
              <p className="text-sm font-medium text-foreground mb-1">
                Interactive Map
              </p>
              <p className="text-xs text-muted-foreground" data-testid="text-map-placeholder">
                Map integration with Google Maps or Leaflet would be implemented here for production use
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
