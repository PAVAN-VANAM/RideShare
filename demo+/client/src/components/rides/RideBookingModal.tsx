import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiService, type Ride, type User } from '@/services/apiService';
import { MapPin, Users, Clock, DollarSign, Leaf } from 'lucide-react';
import { formatDistance } from '@/utils/distance';

interface RideBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  ride: Ride | null;
  nearbyUser?: User & { distance: number };
}

const RideBookingModal: React.FC<RideBookingModalProps> = ({
  isOpen,
  onClose,
  ride,
  nearbyUser
}) => {
  const [seatsToBook, setSeatsToBook] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current user ID from localStorage
  const currentUserId = parseInt(localStorage.getItem("userId") || "1");

  const bookRideMutation = useMutation({
    mutationFn: async () => {
      if (!ride) throw new Error('No ride selected');
      return apiService.createBooking(ride.id!, currentUserId, seatsToBook);
    },
    onSuccess: () => {
      toast({
        title: "Booking Confirmed!",
        description: `Successfully booked ${seatsToBook} seat(s) for the ride.`,
      });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["rides"] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: error.message || "Failed to book the ride. Please try again.",
      });
    },
  });

  const handleBooking = () => {
    if (!ride) return;
    
    if (seatsToBook > ride.availableSeats) {
      toast({
        variant: "destructive",
        title: "Invalid Selection",
        description: `Only ${ride.availableSeats} seats are available.`,
      });
      return;
    }

    bookRideMutation.mutate();
  };

  if (!ride) return null;

  const estimatedFare = ride.farePerKm * ride.distanceKm * seatsToBook;
  const estimatedCO2Saved = ride.distanceKm * 0.2 * seatsToBook; // Rough calculation

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Book Ride
          </DialogTitle>
          <DialogDescription>
            Confirm your booking details for this ride
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Ride Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{ride.sourceAddress}</p>
                <p className="text-sm text-gray-600">Pickup location</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{ride.destinationAddress}</p>
                <p className="text-sm text-gray-600">Destination</p>
              </div>
            </div>

            {nearbyUser && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900">{nearbyUser.name}</p>
                    <p className="text-sm text-blue-700">
                      {formatDistance(nearbyUser.distance)} away • ⭐ {nearbyUser.rating}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    Driver
                  </Badge>
                </div>
              </div>
            )}
          </div>

          {/* Booking Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="seats">Number of Seats</Label>
              <Input
                id="seats"
                type="number"
                min="1"
                max={ride.availableSeats}
                value={seatsToBook}
                onChange={(e) => setSeatsToBook(parseInt(e.target.value) || 1)}
              />
              <p className="text-xs text-gray-500">
                {ride.availableSeats} seats available
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Distance</Label>
              <div className="p-2 bg-gray-50 rounded text-sm">
                {ride.distanceKm} km
              </div>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Cost Breakdown
            </h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Base fare (₹{ride.farePerKm}/km)</span>
                <span>₹{(ride.farePerKm * ride.distanceKm).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Seats × {seatsToBook}</span>
                <span>₹{estimatedFare.toFixed(2)}</span>
              </div>
              {ride.weatherFactorApplied && (
                <div className="flex justify-between text-orange-600">
                  <span>Weather factor</span>
                  <span>+10%</span>
                </div>
              )}
              {ride.trafficFactorApplied && (
                <div className="flex justify-between text-red-600">
                  <span>Traffic factor</span>
                  <span>+15%</span>
                </div>
              )}
              <hr className="my-2" />
              <div className="flex justify-between font-medium">
                <span>Total Estimated Fare</span>
                <span>₹{estimatedFare.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Environmental Impact */}
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium flex items-center gap-2 text-green-800">
              <Leaf className="h-4 w-4" />
              Environmental Impact
            </h4>
            <p className="text-sm text-green-700 mt-1">
              You'll save approximately <strong>{estimatedCO2Saved.toFixed(1)} kg CO₂</strong> by sharing this ride!
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleBooking}
            disabled={bookRideMutation.isPending || seatsToBook > ride.availableSeats}
          >
            {bookRideMutation.isPending ? 'Booking...' : `Book ${seatsToBook} Seat(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RideBookingModal;

