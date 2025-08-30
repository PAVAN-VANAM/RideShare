import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Clock, Users, Leaf, Route, Star, CloudRain, Car } from "lucide-react";
import BookingModal from "./booking-modal";
import type { RideWithDetails } from "@shared/schema";

interface RideCardProps {
  ride: RideWithDetails;
}

export default function RideCard({ ride }: RideCardProps) {
  const [showBookingModal, setShowBookingModal] = useState(false);

  const departureTime = new Date(ride.departureTime);
  const weatherSurge = parseFloat(ride.weatherFactor || "1.0") > 1 ? 
    Math.round((parseFloat(ride.weatherFactor || "1.0") - 1) * 100) : 0;
  const trafficSurge = parseFloat(ride.trafficFactor || "1.0") > 1 ? 
    Math.round((parseFloat(ride.trafficFactor || "1.0") - 1) * 100) : 0;

  const getDriverInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const calculateEstimatedFare = () => {
    const baseDistance = parseFloat(ride.distanceKm || "10");
    const baseFare = baseDistance * parseFloat(ride.farePerKm || "10");
    return Math.round(baseFare * parseFloat(ride.weatherFactor || "1.0") * parseFloat(ride.trafficFactor || "1.0"));
  };

  const calculateCO2Savings = () => {
    const baseDistance = parseFloat(ride.distanceKm || "10");
    // Assume 50% CO₂ savings when sharing vs driving alone
    return (baseDistance * 0.12 * 0.5).toFixed(1); // 0.12 kg CO₂ per km average
  };

  return (
    <>
      <Card className="p-4 hover:border-primary/50 transition-colors cursor-pointer bg-background border border-border">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-primary/10 text-primary">
                {getDriverInitials(ride.driver.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-medium text-foreground" data-testid={`ride-driver-${ride.id}`}>
                {ride.driver.name}
              </h4>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span data-testid={`ride-rating-${ride.id}`}>{ride.driver.rating}</span>
                <div className="flex text-accent">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className={i < Math.floor(parseFloat(ride.driver.rating || "0")) ? "fill-current" : ""}
                    />
                  ))}
                </div>
                <span>•</span>
                <Car size={12} />
                <span>{ride.vehicle.model}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-foreground" data-testid={`ride-fare-${ride.id}`}>
              ₹{calculateEstimatedFare()}
            </p>
            <p className="text-sm text-accent flex items-center">
              <Clock className="mr-1" size={12} />
              <span data-testid={`ride-time-${ride.id}`}>
                {departureTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </p>
          </div>
        </div>

        {/* Route */}
        <div className="mb-3">
          <div className="flex items-center text-sm font-medium text-foreground">
            <span className="truncate" data-testid={`ride-source-${ride.id}`}>{ride.source}</span>
            <Route className="mx-2 text-muted-foreground" size={14} />
            <span className="truncate" data-testid={`ride-destination-${ride.id}`}>{ride.destination}</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm mb-3">
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-muted-foreground">
              <Users className="mr-1" size={14} />
              <span data-testid={`ride-seats-${ride.id}`}>{ride.availableSeats}</span> seats left
            </span>
            <span className="flex items-center text-chart-1">
              <Leaf className="mr-1" size={14} />
              <span data-testid={`ride-co2-${ride.id}`}>{calculateCO2Savings()} kg</span> CO₂ saved
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {weatherSurge > 0 && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 bg-chart-4/10 text-chart-4 border-chart-4/20">
                <CloudRain size={10} className="mr-1" />
                Rain +{weatherSurge}%
              </Badge>
            )}
            {trafficSurge > 0 && (
              <Badge variant="outline" className="text-xs px-2 py-0.5 bg-accent/10 text-accent border-accent/20">
                Peak +{trafficSurge}%
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Route size={14} />
            <span data-testid={`ride-distance-${ride.id}`}>
              {ride.distanceKm ? `${ride.distanceKm} km` : "~10 km"}
            </span>
            <span>•</span>
            <span>~25 min</span>
          </div>
          <Button
            onClick={() => setShowBookingModal(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            size="sm"
            disabled={ride.availableSeats === 0}
            data-testid={`button-book-ride-${ride.id}`}
          >
            {ride.availableSeats === 0 ? "Fully Booked" : "Book Ride"}
          </Button>
        </div>
      </Card>

      <BookingModal
        ride={ride}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />
    </>
  );
}
