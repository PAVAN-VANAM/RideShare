import { api } from '../lib/api';

// Types based on the API documentation
export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  rating?: number;
  stateOfRidePool?: 'ACTIVE' | 'INACTIVE';
  bikeNumber?: string;
  bikeLicense?: string;
  co2Rate?: number;
  pucCertificate?: string;
}

export interface Vehicle {
  id?: number;
  vehicleType: 'TWO_WHEELER' | 'FOUR_WHEELER';
  model: string;
  mileage: number;
  fuelType: 'PETROL' | 'DIESEL' | 'ELECTRIC';
  seats: number;
  co2PerKm: number;
  userId?: number;
}

export interface Ride {
  id?: number;
  userId: number;
  vehicleId: number;
  sourceLat: number;
  sourceLng: number;
  sourceAddress: string;
  destinationLat: number;
  destinationLng: number;
  destinationAddress: string;
  availableSeats: number;
  distanceKm: number;
  farePerKm: number;
  weatherFactorApplied?: boolean;
  trafficFactorApplied?: boolean;
  maxFactorAllowed?: 'WEATHER' | 'TRAFFIC' | 'BOTH';
  createdAt?: string;
  updatedAt?: string;
}

export interface RideBooking {
  id?: number;
  rideId: number;
  poolUserId: number;
  seatsBooked: number;
  fare?: number;
  co2Saved?: number;
  bookingTime?: string;
}

export interface FareRule {
  id?: number;
  rideId: number;
  baseFarePerKm: number;
  weatherMultiplier: number;
  trafficMultiplier: number;
  appliedFactor: 'WEATHER' | 'TRAFFIC' | 'BOTH';
  createdAt?: string;
}

export interface CO2Sustainability {
  id?: number;
  rideId: number;
  userId: number;
  co2OwnVehicle: number;
  co2Pooled: number;
  co2Saved: number;
  createdAt?: string;
}

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface Route {
  id?: number;
  rideId: number;
  coordinates: Coordinate[];
  createdAt?: string;
}

// API Service Class
class ApiService {
  // User APIs
  async createUser(userData: User): Promise<User> {
    return api.post('/users', userData);
  }

  async getAllUsers(): Promise<User[]> {
    return api.get('/users');
  }

  async getUserById(id: number): Promise<User> {
    return api.get(`/users/${id}`);
  }

  async loginUser(email: string, password: string): Promise<any> {
    return api.post('/users/login', { email, password });
  }

  async updateUser(id: number, userData: User): Promise<User> {
    return api.put(`/users/${id}`, userData);
  }

  async deleteUser(id: number): Promise<void> {
    return api.delete(`/users/${id}`);
  }

  // Vehicle APIs
  async createVehicle(userId: number, vehicleData: Vehicle): Promise<Vehicle> {
    return api.post(`/vehicles/user/${userId}`, vehicleData);
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    return api.get('/vehicles');
  }

  async getVehicleById(id: number): Promise<Vehicle> {
    return api.get(`/vehicles/${id}`);
  }

  async getUserVehicles(userId: number): Promise<Vehicle[]> {
    return api.get(`/vehicles/user/${userId}`);
  }

  async updateVehicle(id: number, vehicleData: Vehicle): Promise<Vehicle> {
    return api.put(`/vehicles/${id}`, vehicleData);
  }

  async deleteVehicle(id: number): Promise<void> {
    return api.delete(`/vehicles/${id}`);
  }

  // Ride APIs
  async createRide(rideData: Ride): Promise<Ride> {
    return api.post('/rides', rideData);
  }

  async getAllRides(): Promise<Ride[]> {
    return api.get('/rides');
  }

  async getRideById(id: number): Promise<Ride> {
    return api.get(`/rides/${id}`);
  }

  async updateRide(id: number, rideData: Ride): Promise<Ride> {
    return api.put(`/rides/${id}`, rideData);
  }

  async deleteRide(id: number): Promise<void> {
    return api.delete(`/rides/${id}`);
  }

  // Ride Booking APIs
  async createBooking(rideId: number, poolUserId: number, seatsBooked: number): Promise<RideBooking> {
    return api.post(`/bookings?rideId=${rideId}&poolUserId=${poolUserId}&seatsBooked=${seatsBooked}`);
  }

  async getAllBookings(): Promise<RideBooking[]> {
    return api.get('/bookings');
  }

  async getBookingById(id: number): Promise<RideBooking> {
    return api.get(`/bookings/${id}`);
  }

  async getRideBookings(rideId: number): Promise<RideBooking[]> {
    return api.get(`/bookings/ride/${rideId}`);
  }

  async getUserBookings(userId: number): Promise<RideBooking[]> {
    return api.get(`/bookings/user/${userId}`);
  }

  async deleteBooking(id: number): Promise<void> {
    return api.delete(`/bookings/${id}`);
  }

  // Fare Rule APIs
  async createFareRule(fareRuleData: FareRule): Promise<FareRule> {
    return api.post('/farerules', fareRuleData);
  }

  async getAllFareRules(): Promise<FareRule[]> {
    return api.get('/farerules');
  }

  async getFareRuleById(id: number): Promise<FareRule> {
    return api.get(`/farerules/${id}`);
  }

  async deleteFareRule(id: number): Promise<void> {
    return api.delete(`/farerules/${id}`);
  }

  // CO2 Sustainability APIs
  async createCO2Record(co2Data: CO2Sustainability): Promise<CO2Sustainability> {
    return api.post('/co2', co2Data);
  }

  async getAllCO2Records(): Promise<CO2Sustainability[]> {
    return api.get('/co2');
  }

  async getCO2RecordById(id: number): Promise<CO2Sustainability> {
    return api.get(`/co2/${id}`);
  }

  async deleteCO2Record(id: number): Promise<void> {
    return api.delete(`/co2/${id}`);
  }

  // Route APIs
  async createRoute(routeData: Route): Promise<Route> {
    return api.post('/routes', routeData);
  }

  async getAllRoutes(): Promise<Route[]> {
    return api.get('/routes');
  }

  async getRouteById(id: number): Promise<Route> {
    return api.get(`/routes/${id}`);
  }

  async deleteRoute(id: number): Promise<void> {
    return api.delete(`/routes/${id}`);
  }

  // Helper methods for ride-sharing functionality
  async findNearbyRides(lat: number, lng: number, radiusKm: number = 5): Promise<Ride[]> {
    // This would need to be implemented on the backend
    // For now, we'll get all rides and filter client-side
    const allRides = await this.getAllRides();
    return allRides.filter(ride => {
      const distance = this.calculateDistance(lat, lng, ride.sourceLat, ride.sourceLng);
      return distance <= radiusKm;
    });
  }

  async findNearbyUsers(lat: number, lng: number, radiusKm: number = 1): Promise<User[]> {
    // This would need to be implemented on the backend with user location tracking
    // For now, return empty array as placeholder
    return [];
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export const apiService = new ApiService();
export default apiService;

