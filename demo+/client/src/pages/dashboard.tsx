import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Search, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LoadingSpinner from "@/components/ui/loading-spinner";
import VehicleCard from "@/components/vehicles/vehicle-card";
import NearbyUsersMap from "@/components/rides/NearbyUsersMap";
import { apiService, type Vehicle, type RideBooking, type User } from "@/services/apiService";

export default function Dashboard() {
  const [selectedRideType, setSelectedRideType] = useState<'pooled' | 'ride' | null>(null);
  
  // Get current user from localStorage or auth context
  const currentUser: User = {
    id: parseInt(localStorage.getItem("userId") || "1"),
    name: localStorage.getItem("userName") || "John Doe",
    email: localStorage.getItem("userEmail") || "john@example.com",
    rating: 4.5,
    stateOfRidePool: "ACTIVE",
  };

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["vehicles", currentUser.id],
    queryFn: () => apiService.getUserVehicles(currentUser.id!),
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery<RideBooking[]>({
    queryKey: ["bookings", currentUser.id],
    queryFn: () => apiService.getUserBookings(currentUser.id!),
  });

  return (
    <div className="space-y-8 m-8">
      {/* Dashboard Header */}
      <section>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-welcome">
              Welcome back, {currentUser.name}!
            </h1>
            <p className="text-muted-foreground">Here's your eco-friendly travel impact</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0">
            <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-share-ride">
              <Link href="/share-ride">
                <Plus className="mr-2" size={16} />
                Share Ride
              </Link>
            </Button>
            <Button asChild className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-find-ride">
              <Link href="/find-ride">
                <Search className="mr-2" size={16} />
                Find Ride
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Rides</p>
                  <p className="text-2xl font-bold">{bookings?.length || 0}</p>
                </div>
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Search className="h-4 w-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CO₂ Saved</p>
                  <p className="text-2xl font-bold">
                    {bookings?.reduce((total, booking) => total + (booking.co2Saved || 0), 0).toFixed(1) || 0} kg
                  </p>
                </div>
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-sm">🌱</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Rating</p>
                  <p className="text-2xl font-bold">{currentUser.rating} ⭐</p>
                </div>
                <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Users className="h-4 w-4 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Nearby Users */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users size={20} />
                  Nearby Users
                </CardTitle>
                <Select value={selectedRideType || ""} onValueChange={(value) => setSelectedRideType(value as 'pooled' | 'ride')}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pooled">Pooled</SelectItem>
                    <SelectItem value="ride">Ride</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>
          
          <NearbyUsersMap 
            selectedRideType={selectedRideType}
            onUserSelect={(user) => console.log('Selected user:', user)}
          />
        </div>

        {/* Right Column: Recent Activity & Vehicles */}
        <div className="space-y-6">
          
          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : bookings && bookings.length > 0 ? (
                <div className="space-y-4">
                  {bookings.slice(0, 3).map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-4 bg-background rounded-lg border border-border"
                      data-testid={`booking-card-${booking.id}`}
                    >
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">
                          Booking #{booking.id}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Seats: {booking.seatsBooked}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {booking.bookingTime ? new Date(booking.bookingTime).toLocaleDateString() : 'Recent'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-foreground" data-testid={`booking-fare-${booking.id}`}>
                          ₹{booking.fare || 0}
                        </p>
                        <p className="text-sm text-chart-1" data-testid={`booking-co2-${booking.id}`}>
                          {booking.co2Saved || 0} kg CO₂ saved
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground" data-testid="text-no-bookings">
                    No bookings yet. Start by finding a ride!
                  </p>
                  <Button asChild className="mt-4" data-testid="button-find-first-ride">
                    <Link href="/find-ride">Find Your First Ride</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Vehicles */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Vehicles</CardTitle>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="text-primary hover:text-primary/80"
                  data-testid="button-add-vehicle"
                >
                  <Link href="/vehicles">
                    <Plus className="mr-1" size={16} />
                    Add Vehicle
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {vehiclesLoading ? (
                <div className="flex justify-center py-4">
                  <LoadingSpinner />
                </div>
              ) : vehicles && vehicles.length > 0 ? (
                <div className="space-y-3">
                  {vehicles.slice(0, 2).map((vehicle) => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} compact />
                  ))}
                  {vehicles.length > 2 && (
                    <Button asChild variant="ghost" size="sm" className="w-full mt-2" data-testid="button-view-all-vehicles">
                      <Link href="/vehicles">View All Vehicles</Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-2" data-testid="text-no-vehicles">
                    No vehicles added yet
                  </p>
                  <Button asChild size="sm" data-testid="button-add-first-vehicle">
                    <Link href="/vehicles">Add Your First Vehicle</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
