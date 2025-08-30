import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Flag, Share } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { apiService, type Vehicle, type Ride } from "@/services/apiService";
import { z } from "zod";
import { useGeolocation } from "@/hooks/useGeolocation";
import GoogleMap from "@/components/maps/GoogleMap";

const shareRideSchema = z.object({
  sourceLat: z.number(),
  sourceLng: z.number(),
  sourceAddress: z.string().min(1, "Source address is required"),
  destinationLat: z.number(),
  destinationLng: z.number(),
  destinationAddress: z.string().min(1, "Destination address is required"),
  vehicleId: z.number(),
  availableSeats: z.number().min(1).max(8),
  farePerKm: z.number().min(1),
  distanceKm: z.number().min(0.1),
  weatherFactorApplied: z.boolean().optional(),
  trafficFactorApplied: z.boolean().optional(),
  maxFactorAllowed: z.enum(['WEATHER', 'TRAFFIC', 'BOTH']).optional(),
});

type ShareRideFormData = z.infer<typeof shareRideSchema>;

export default function ShareRide() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { latitude, longitude } = useGeolocation();

  // Get current user ID from localStorage or auth context
  const currentUserId = parseInt(localStorage.getItem("userId") || "1");

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["vehicles", currentUserId],
    queryFn: () => apiService.getUserVehicles(currentUserId),
  });

  const { data: myRides, isLoading: ridesLoading } = useQuery<Ride[]>({
    queryKey: ["rides"],
    queryFn: () => apiService.getAllRides(),
  });

  const createRideMutation = useMutation({
    mutationFn: async (data: ShareRideFormData) => {
      return apiService.createRide({
        ...data,
        userId: currentUserId,
      });
    },
    onSuccess: () => {
      toast({
        title: "Ride created successfully!",
        description: "Your ride is now available for others to book.",
      });
      queryClient.invalidateQueries({ queryKey: ["rides"] });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to create ride",
        description: error.message || "Something went wrong",
      });
    },
  });

  const form = useForm<ShareRideFormData>({
    resolver: zodResolver(shareRideSchema),
    defaultValues: {
      sourceAddress: "",
      destinationAddress: "",
      sourceLat: latitude || 0,
      sourceLng: longitude || 0,
      destinationLat: 0,
      destinationLng: 0,
      vehicleId: 0,
      availableSeats: 2,
      farePerKm: 10,
      distanceKm: 0,
      weatherFactorApplied: false,
      trafficFactorApplied: false,
      maxFactorAllowed: 'BOTH',
    },
  });

  const onSubmit = (data: any) => {
    createRideMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-share-ride-title">
          Share Your Ride
        </h1>
        <p className="text-muted-foreground">
          Offer seats in your vehicle and help others while reducing emissions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Share Ride Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create a New Ride</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Route Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Route Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="source">Starting Point</Label>
                      <div className="relative">
                        <Input
                          id="source"
                          placeholder="Enter starting location"
                          {...form.register("source")}
                          className="pl-10"
                          data-testid="input-source"
                        />
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                      </div>
                      {form.formState.errors.source && (
                        <p className="text-sm text-destructive" data-testid="error-source">
                          {form.formState.errors.source.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="destination">Destination</Label>
                      <div className="relative">
                        <Input
                          id="destination"
                          placeholder="Enter destination"
                          {...form.register("destination")}
                          className="pl-10"
                          data-testid="input-destination"
                        />
                        <Flag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                      </div>
                      {form.formState.errors.destination && (
                        <p className="text-sm text-destructive" data-testid="error-destination">
                          {form.formState.errors.destination.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Vehicle and Pricing */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Vehicle & Pricing</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vehicleId">Vehicle</Label>
                      <Select onValueChange={(value) => form.setValue("vehicleId", value)} data-testid="select-vehicle">
                        <SelectTrigger>
                          <SelectValue placeholder="Select vehicle" />
                        </SelectTrigger>
                        <SelectContent>
                          {vehiclesLoading ? (
                            <div className="flex justify-center py-2">
                              <LoadingSpinner size="sm" />
                            </div>
                          ) : vehicles && vehicles.length > 0 ? (
                            vehicles.map((vehicle) => (
                              <SelectItem key={vehicle.id} value={vehicle.id}>
                                {vehicle.model} ({vehicle.seats} seats)
                              </SelectItem>
                            ))
                          ) : (
                            <div className="py-2 px-3 text-sm text-muted-foreground">
                              No vehicles found. Add a vehicle first.
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.vehicleId && (
                        <p className="text-sm text-destructive" data-testid="error-vehicle">
                          {form.formState.errors.vehicleId.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="totalSeats">Available Seats</Label>
                      <Input
                        id="totalSeats"
                        type="number"
                        min="1"
                        max="4"
                        {...form.register("totalSeats", { valueAsNumber: true })}
                        data-testid="input-seats"
                      />
                      {form.formState.errors.totalSeats && (
                        <p className="text-sm text-destructive" data-testid="error-seats">
                          {form.formState.errors.totalSeats.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="farePerKm">Fare per km (₹)</Label>
                      <Input
                        id="farePerKm"
                        type="number"
                        min="5"
                        step="0.5"
                        {...form.register("farePerKm", { valueAsNumber: true })}
                        data-testid="input-fare"
                      />
                      {form.formState.errors.farePerKm && (
                        <p className="text-sm text-destructive" data-testid="error-fare">
                          {form.formState.errors.farePerKm.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Schedule */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Schedule</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Departure Date</Label>
                      <Input
                        id="date"
                        type="date"
                        {...form.register("date")}
                        min={new Date().toISOString().split('T')[0]}
                        data-testid="input-date"
                      />
                      {form.formState.errors.date && (
                        <p className="text-sm text-destructive" data-testid="error-date">
                          {form.formState.errors.date.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="time">Departure Time</Label>
                      <Input
                        id="time"
                        type="time"
                        {...form.register("time")}
                        data-testid="input-time"
                      />
                      {form.formState.errors.time && (
                        <p className="text-sm text-destructive" data-testid="error-time">
                          {form.formState.errors.time.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createRideMutation.isPending || !vehicles || vehicles.length === 0}
                  data-testid="button-create-ride"
                >
                  {createRideMutation.isPending ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Creating ride...
                    </>
                  ) : (
                    <>
                      <Share className="mr-2" size={16} />
                      Create Ride
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* My Rides */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>My Active Rides</CardTitle>
            </CardHeader>
            <CardContent>
              {ridesLoading ? (
                <div className="flex justify-center py-4">
                  <LoadingSpinner />
                </div>
              ) : myRides && myRides.length > 0 ? (
                <div className="space-y-3">
                  {myRides
                    .filter(ride => ride.status === 'active')
                    .slice(0, 3)
                    .map((ride) => (
                    <div
                      key={ride.id}
                      className="p-3 bg-background rounded-lg border border-border"
                      data-testid={`my-ride-${ride.id}`}
                    >
                      <h4 className="font-medium text-sm">
                        {ride.source} → {ride.destination}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {new Date(ride.departureTime).toLocaleString()}
                      </p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-muted-foreground">
                          {ride.availableSeats} seats available
                        </span>
                        <span className="text-xs font-medium">
                          ₹{ride.farePerKm}/km
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground" data-testid="text-no-rides">
                    No active rides. Create your first ride!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
