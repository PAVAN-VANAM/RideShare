import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default('0.0'),
  totalRides: integer("total_rides").default(0),
  co2Saved: decimal("co2_saved", { precision: 10, scale: 2 }).default('0.0'),
  moneySaved: decimal("money_saved", { precision: 10, scale: 2 }).default('0.0'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vehicles = pgTable("vehicles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  model: text("model").notNull(),
  type: text("type").notNull(), // car, motorcycle, etc
  fuelType: text("fuel_type").notNull(), // petrol, diesel, electric, hybrid
  seats: integer("seats").notNull(),
  mileage: decimal("mileage", { precision: 5, scale: 2 }).notNull(),
  co2PerKm: decimal("co2_per_km", { precision: 5, scale: 2 }).notNull(),
  registrationNumber: text("registration_number"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rides = pgTable("rides", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: uuid("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  departureTime: timestamp("departure_time").notNull(),
  totalSeats: integer("total_seats").notNull(),
  availableSeats: integer("available_seats").notNull(),
  farePerKm: decimal("fare_per_km", { precision: 5, scale: 2 }).notNull(),
  distanceKm: decimal("distance_km", { precision: 8, scale: 2 }),
  weatherFactor: decimal("weather_factor", { precision: 3, scale: 2 }).default('1.0'),
  trafficFactor: decimal("traffic_factor", { precision: 3, scale: 2 }).default('1.0'),
  status: text("status").default('active'), // active, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  rideId: uuid("ride_id").notNull().references(() => rides.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  seatsBooked: integer("seats_booked").notNull(),
  totalFare: decimal("total_fare", { precision: 10, scale: 2 }).notNull(),
  co2Saved: decimal("co2_saved", { precision: 8, scale: 2 }),
  status: text("status").default('confirmed'), // confirmed, cancelled, completed
  bookedAt: timestamp("booked_at").defaultNow(),
});

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  name: true,
  phone: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  userId: true,
  isActive: true,
  createdAt: true,
});

export const insertRideSchema = createInsertSchema(rides).omit({
  id: true,
  userId: true,
  availableSeats: true,
  distanceKm: true,
  weatherFactor: true,
  trafficFactor: true,
  status: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  totalFare: true,
  co2Saved: true,
  status: true,
  bookedAt: true,
});

export const searchRideSchema = z.object({
  source: z.string().min(1, "Source is required"),
  destination: z.string().min(1, "Destination is required"),
  date: z.string(),
  passengers: z.number().min(1).max(4),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type Ride = typeof rides.$inferSelect;
export type InsertRide = z.infer<typeof insertRideSchema>;

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type SearchRideData = z.infer<typeof searchRideSchema>;

// Extended types for API responses
export type RideWithDetails = Ride & {
  driver: Pick<User, 'id' | 'name' | 'rating'>;
  vehicle: Pick<Vehicle, 'model' | 'type' | 'seats'>;
};

export type BookingWithDetails = Booking & {
  ride: RideWithDetails;
};
