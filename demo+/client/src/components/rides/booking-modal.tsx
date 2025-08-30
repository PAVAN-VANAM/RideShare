import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Clock, Users, Leaf, X } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { api } from "@/lib/api";
import type { RideWithDetails } from "@shared/schema";

interface BookingModalProps {
  ride: RideWithDetails;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ ride, isOpen, onClose }: BookingModalProps) {
  const [seatsBooked, setSeatsBooked] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const calculateFare = () => {
    const baseDistance = parseFloat(ride.distanceKm || "10");
    const baseFare = baseDistance * parseFloat(ride.farePerKm || "10") * seatsBooked;
    const totalFare = baseFare * parseFloat(ride.weatherFactor || "1.0") * parseFloat(ride.trafficFactor || "1.0");
    return Math.round(totalFare);
  };

  const calculateCO2Savings = () => {
    const baseDistance = parseFloat(ride.distanceKm || "10");
    // Assume 50% CO₂ savings when sharing vs driving alone
    return (baseDistance * 0.12 * 0.5 * seatsBooked).toFixed(1);
  };

  const bookingMutation = useMutation({
    mutationFn: async () => {
      return api.post("/api/bookings", {
        rideId: ride.id,
        seatsBooked,
      });
    },
    onSuccess: () => {
      toast({
        title: "Ride booked successfully! 🎉",
        description: "You'll receive a confirmation shortly. Have a great trip!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rides/search"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Booking failed",
        description: error.message || "Unable to book the ride. Please try again.",
      });
    },
  });

  const handleBooking = () => {
    bookingMutation.mutate();
  };

  const departureTime = new Date(ride.departureTime);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Confirm Booking</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
              data-testid="button-close-modal"
            >
              <X size={16} />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Driver & Route Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Driver</span>
              <span className="font-medium" data-testid="booking-driver-name">
                {ride.driver.name}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Vehicle</span>
              <span className="font-medium" data-testid="booking-vehicle">
                {ride.vehicle.model}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Route</span>
              <span className="font-medium text-right" data-testid="booking-route">
                {ride.source} → {ride.destination}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Departure</span>
              <span className="font-medium flex items-center" data-testid="booking-departure">
                <Clock className="mr-1" size={14} />
                {departureTime.toLocaleDateString()} {departureTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <Separator />

          {/* Booking Details */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="seats">Number of Passengers</Label>
              <Select
                value={seatsBooked.toString()}
                onValueChange={(value) => setSeatsBooked(parseInt(value))}
              >
                <SelectTrigger data-testid="select-booking-seats">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[...Array(Math.min(ride.availableSeats, 4))].map((_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1} {i + 1 === 1 ? "Passenger" : "Passengers"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center">
                <Users className="mr-1" size={14} />
                Passengers
              </span>
              <span className="font-medium" data-testid="booking-passengers">
                {seatsBooked} {seatsBooked === 1 ? "person" : "people"}
              </span>
            </div>
          </div>

          <Separator />

          {/* Pricing & Environmental Impact */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Base Fare</span>
              <span className="font-medium">
                ₹{Math.round(parseFloat(ride.distanceKm || "10") * parseFloat(ride.farePerKm || "10") * seatsBooked)}
              </span>
            </div>

            {parseFloat(ride.weatherFactor || "1.0") > 1 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-chart-4">Weather Adjustment</span>
                <span className="text-chart-4">
                  +{Math.round((parseFloat(ride.weatherFactor || "1.0") - 1) * 100)}%
                </span>
              </div>
            )}

            {parseFloat(ride.trafficFactor || "1.0") > 1 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-accent">Traffic Adjustment</span>
                <span className="text-accent">
                  +{Math.round((parseFloat(ride.trafficFactor || "1.0") - 1) * 100)}%
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t">
              <span className="font-medium">Total Fare</span>
              <span className="text-lg font-semibold text-primary" data-testid="booking-total-fare">
                ₹{calculateFare()}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center">
                <Leaf className="mr-1" size={14} />
                CO₂ Saved
              </span>
              <span className="font-medium text-chart-1" data-testid="booking-co2-saved">
                {calculateCO2Savings()} kg 🌱
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={bookingMutation.isPending}
              data-testid="button-cancel-booking"
            >
              Cancel
            </Button>
            <Button
              onClick={handleBooking}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={bookingMutation.isPending}
              data-testid="button-confirm-booking"
            >
              {bookingMutation.isPending ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
