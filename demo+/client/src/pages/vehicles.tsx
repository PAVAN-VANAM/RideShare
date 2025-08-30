import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import VehicleCard from "@/components/vehicles/vehicle-card";
import AddVehicleForm from "@/components/vehicles/add-vehicle-form";
import LoadingSpinner from "@/components/ui/loading-spinner";
import type { Vehicle } from "@shared/schema";

export default function Vehicles() {
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: vehicles, isLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-vehicles-title">
            My Vehicles
          </h1>
          <p className="text-muted-foreground">
            Manage your vehicles to share rides and contribute to a greener environment
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="button-add-vehicle"
        >
          <Plus className="mr-2" size={16} />
          Add Vehicle
        </Button>
      </div>

      {showAddForm && (
        <Card className="fade-in">
          <CardHeader>
            <CardTitle>Add New Vehicle</CardTitle>
          </CardHeader>
          <CardContent>
            <AddVehicleForm onSuccess={() => setShowAddForm(false)} onCancel={() => setShowAddForm(false)} />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : vehicles && vehicles.length > 0 ? (
          vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))
        ) : (
          <div className="col-span-full">
            <Card>
              <CardContent className="pt-12 pb-12">
                <div className="text-center">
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
                        d="M19 14l-4 4-4-4m0-8l4-4 4 4"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    No Vehicles Added
                  </h3>
                  <p className="text-muted-foreground mb-4" data-testid="text-no-vehicles">
                    Add your first vehicle to start sharing rides and earning eco-points
                  </p>
                  <Button
                    onClick={() => setShowAddForm(true)}
                    data-testid="button-add-first-vehicle"
                  >
                    Add Your First Vehicle
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
