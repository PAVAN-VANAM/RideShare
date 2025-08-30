import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RideSearch from "@/components/rides/ride-search";
import RideCard from "@/components/rides/ride-card";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { apiService, type Ride } from "@/services/apiService";
import { useGeolocation } from "@/hooks/useGeolocation";

interface SearchRideData {
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  date?: string;
  seats?: number;
}

export default function FindRide() {
  const [searchParams, setSearchParams] = useState<SearchRideData | null>(null);
  const { latitude, longitude } = useGeolocation();

  const { data: rides, isLoading } = useQuery<Ride[]>({
    queryKey: ["rides", searchParams],
    queryFn: async () => {
      if (!searchParams) return [];
      
      // Find nearby rides based on pickup location
      return await apiService.findNearbyRides(
        searchParams.pickupLat,
        searchParams.pickupLng,
        5 // 5km radius
      );
    },
    enabled: !!searchParams,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-find-ride-title">
          Find a Ride
        </h1>
        <p className="text-muted-foreground">
          Search for available rides and join others to save money and reduce emissions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Search Section */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Search Rides</CardTitle>
            </CardHeader>
            <CardContent>
              <RideSearch onSearch={setSearchParams} />
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Available Rides</CardTitle>
                {rides && (
                  <span className="text-sm text-muted-foreground" data-testid="text-rides-count">
                    {rides.length} rides found
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!searchParams ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Start Your Search
                  </h3>
                  <p className="text-muted-foreground" data-testid="text-search-prompt">
                    Enter your pickup and destination locations to find available rides
                  </p>
                </div>
              ) : isLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner />
                </div>
              ) : rides && rides.length > 0 ? (
                <div className="space-y-4">
                  {rides.map((ride) => (
                    <RideCard key={ride.id} ride={ride} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    No Rides Found
                  </h3>
                  <p className="text-muted-foreground" data-testid="text-no-rides">
                    Try adjusting your search criteria or search for a different date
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
