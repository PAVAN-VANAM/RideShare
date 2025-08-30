import React, { useState, useEffect } from 'react';
import GoogleMap from '../maps/GoogleMap';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import RideBookingModal from './RideBookingModal';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getUsersWithinRadius, formatDistance } from '@/utils/distance';
import { apiService, type User, type Ride } from '@/services/apiService';
import { MapPin, Users, Car, Clock } from 'lucide-react';

interface NearbyUser extends User {
  distance: number;
  currentRide?: Ride;
  location: { lat: number; lng: number };
}

interface NearbyUsersMapProps {
  selectedRideType: 'pooled' | 'ride' | null;
  onUserSelect?: (user: NearbyUser) => void;
}

const NearbyUsersMap: React.FC<NearbyUsersMapProps> = ({ 
  selectedRideType, 
  onUserSelect 
}) => {
  const { latitude, longitude, error: locationError } = useGeolocation();
  const [nearbyUsers, setNearbyUsers] = useState<NearbyUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<NearbyUser | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);

  // Mock data for demonstration - in real app, this would come from API
  const mockUsers: NearbyUser[] = [
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      rating: 4.5,
      stateOfRidePool: "ACTIVE",
      distance: 0.3,
      location: { lat: latitude ? latitude + 0.002 : 0, lng: longitude ? longitude + 0.001 : 0 },
      currentRide: {
        id: 1,
        userId: 1,
        vehicleId: 1,
        sourceLat: latitude ? latitude + 0.002 : 0,
        sourceLng: longitude ? longitude + 0.001 : 0,
        sourceAddress: "Downtown Plaza",
        destinationLat: latitude ? latitude + 0.02 : 0,
        destinationLng: longitude ? longitude + 0.01 : 0,
        destinationAddress: "Tech Park",
        availableSeats: 2,
        distanceKm: 15.5,
        farePerKm: 12,
      }
    },
    {
      id: 2,
      name: "Sarah Wilson",
      email: "sarah@example.com",
      rating: 4.8,
      stateOfRidePool: "ACTIVE",
      distance: 0.7,
      location: { lat: latitude ? latitude - 0.003 : 0, lng: longitude ? longitude + 0.002 : 0 },
      currentRide: {
        id: 2,
        userId: 2,
        vehicleId: 2,
        sourceLat: latitude ? latitude - 0.003 : 0,
        sourceLng: longitude ? longitude + 0.002 : 0,
        sourceAddress: "Central Station",
        destinationLat: latitude ? latitude + 0.015 : 0,
        destinationLng: longitude ? longitude + 0.015 : 0,
        destinationAddress: "Business District",
        availableSeats: 1,
        distanceKm: 12.3,
        farePerKm: 10,
      }
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike@example.com",
      rating: 4.2,
      stateOfRidePool: "ACTIVE",
      distance: 0.9,
      location: { lat: latitude ? latitude + 0.004 : 0, lng: longitude ? longitude - 0.002 : 0 },
      currentRide: {
        id: 3,
        userId: 3,
        vehicleId: 3,
        sourceLat: latitude ? latitude + 0.004 : 0,
        sourceLng: longitude ? longitude - 0.002 : 0,
        sourceAddress: "Mall Complex",
        destinationLat: latitude ? latitude + 0.025 : 0,
        destinationLng: longitude ? longitude + 0.005 : 0,
        destinationAddress: "Airport",
        availableSeats: 3,
        distanceKm: 25.8,
        farePerKm: 15,
      }
    }
  ];

  useEffect(() => {
    if (latitude && longitude && selectedRideType) {
      setLoading(true);
      
      // Simulate API call delay
      setTimeout(() => {
        const usersInRadius = getUsersWithinRadius(
          { lat: latitude, lng: longitude },
          mockUsers,
          1 // 1km radius
        );
        
        setNearbyUsers(usersInRadius);
        setLoading(false);
      }, 1000);
    }
  }, [latitude, longitude, selectedRideType]);

  const handleUserClick = (user: NearbyUser) => {
    setSelectedUser(user);
    onUserSelect?.(user);
  };

  const handleBookRide = (user: NearbyUser) => {
    if (user.currentRide) {
      setSelectedRide(user.currentRide);
      setSelectedUser(user);
      setBookingModalOpen(true);
    }
  };

  const mapMarkers = nearbyUsers.map(user => ({
    id: user.id!.toString(),
    position: user.location,
    title: `${user.name} (${formatDistance(user.distance)})`,
    info: `
      <div class="p-2">
        <h3 class="font-semibold">${user.name}</h3>
        <p class="text-sm text-gray-600">Distance: ${formatDistance(user.distance)}</p>
        <p class="text-sm text-gray-600">Rating: ⭐ ${user.rating}</p>
        ${user.currentRide ? `
          <div class="mt-2 text-xs">
            <p><strong>Trip:</strong> ${user.currentRide.sourceAddress} → ${user.currentRide.destinationAddress}</p>
            <p><strong>Seats:</strong> ${user.currentRide.availableSeats} available</p>
            <p><strong>Fare:</strong> ₹${user.currentRide.farePerKm}/km</p>
          </div>
        ` : ''}
      </div>
    `
  }));

  // Add current user marker
  if (latitude && longitude) {
    mapMarkers.push({
      id: 'current-user',
      position: { lat: latitude, lng: longitude },
      title: 'Your Location',
      info: '<div class="p-2"><h3 class="font-semibold text-blue-600">Your Location</h3></div>'
    });
  }

  if (locationError) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <MapPin className="mx-auto mb-2" size={24} />
            <p>Location access required to show nearby users</p>
            <p className="text-sm text-gray-500 mt-1">{locationError}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!selectedRideType) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <Users className="mx-auto mb-2" size={24} />
            <p>Select "Pooled" or "Ride" to see nearby users</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Nearby Users ({nearbyUsers.length})
            <Badge variant="outline">{selectedRideType}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latitude && longitude ? (
            <GoogleMap
              apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'demo-key'}
              center={{ lat: latitude, lng: longitude }}
              zoom={15}
              markers={mapMarkers}
              className="w-full h-64 rounded-lg"
            />
          ) : (
            <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Loading map...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* User List */}
      <Card>
        <CardHeader>
          <CardTitle>User Details</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">
              <p className="text-gray-500">Finding nearby users...</p>
            </div>
          ) : nearbyUsers.length > 0 ? (
            <div className="space-y-3">
              {nearbyUsers.map((user) => (
                <div
                  key={user.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedUser?.id === user.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleUserClick(user)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{user.name}</h4>
                      <p className="text-sm text-gray-600">
                        {formatDistance(user.distance)} away • ⭐ {user.rating}
                      </p>
                    </div>
                    <Badge 
                      variant={user.stateOfRidePool === 'ACTIVE' ? 'default' : 'secondary'}
                    >
                      {user.stateOfRidePool}
                    </Badge>
                  </div>
                  
                  {user.currentRide && (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                      <div className="flex items-center gap-1 mb-1">
                        <Car size={12} />
                        <span className="font-medium">Current Trip</span>
                      </div>
                      <p>{user.currentRide.sourceAddress} → {user.currentRide.destinationAddress}</p>
                      <div className="flex justify-between mt-1">
                        <span>{user.currentRide.availableSeats} seats</span>
                        <span>₹{user.currentRide.farePerKm}/km</span>
                        <span>{user.currentRide.distanceKm}km</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" variant="outline" className="text-xs">
                      View Profile
                    </Button>
                    <Button 
                      size="sm" 
                      className="text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBookRide(user);
                      }}
                    >
                      {selectedRideType === 'pooled' ? 'Join Pool' : 'Book Ride'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <Users className="mx-auto mb-2 text-gray-400" size={24} />
              <p className="text-gray-500">No users found within 1km radius</p>
              <p className="text-xs text-gray-400 mt-1">
                Try expanding your search area or check back later
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Booking Modal */}
      <RideBookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        ride={selectedRide}
        nearbyUser={selectedUser ? { ...selectedUser, distance: selectedUser.distance } : undefined}
      />
    </div>
  );
};

export default NearbyUsersMap;

