import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Car, Users, Fuel, Edit, Trash2, Bike } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { api } from "@/lib/api";
import type { Vehicle } from "@shared/schema";

interface VehicleCardProps {
  vehicle: Vehicle;
  compact?: boolean;
}

export default function VehicleCard({ vehicle, compact = false }: VehicleCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteVehicleMutation = useMutation({
    mutationFn: async () => {
      return api.delete(`/api/vehicles/${vehicle.id}`);
    },
    onSuccess: () => {
      toast({
        title: "Vehicle removed",
        description: "Your vehicle has been successfully removed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to remove vehicle",
        description: error.message || "Something went wrong",
      });
    },
  });

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to remove ${vehicle.model}?`)) {
      deleteVehicleMutation.mutate();
    }
  };

  const getVehicleIcon = () => {
    switch (vehicle.type.toLowerCase()) {
      case "motorcycle":
      case "bike":
        return <Bike className="text-secondary" size={compact ? 16 : 20} />;
      default:
        return <Car className="text-primary" size={compact ? 16 : 20} />;
    }
  };

  const getCO2Rating = () => {
    const co2PerKm = parseFloat(vehicle.co2PerKm);
    if (co2PerKm < 100) return { label: "Ultra Low", color: "bg-chart-1/10 text-chart-1" };
    if (co2PerKm < 150) return { label: "Low CO₂", color: "bg-chart-1/10 text-chart-1" };
    if (co2PerKm < 200) return { label: "Medium", color: "bg-accent/10 text-accent" };
    return { label: "High", color: "bg-chart-4/10 text-chart-4" };
  };

  const co2Rating = getCO2Rating();

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            {getVehicleIcon()}
          </div>
          <div>
            <h4 className="font-medium text-foreground" data-testid={`vehicle-model-${vehicle.id}`}>
              {vehicle.model}
            </h4>
            <p className="text-sm text-muted-foreground">
              <span data-testid={`vehicle-seats-${vehicle.id}`}>{vehicle.seats}</span> seats • 
              <span data-testid={`vehicle-mileage-${vehicle.id}`}> {vehicle.mileage}</span> km/l
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={`text-xs ${co2Rating.color}`} data-testid={`vehicle-co2-rating-${vehicle.id}`}>
            {co2Rating.label}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              {getVehicleIcon()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground" data-testid={`vehicle-model-${vehicle.id}`}>
                {vehicle.model}
              </h3>
              <p className="text-sm text-muted-foreground capitalize">
                {vehicle.type} • {vehicle.fuelType}
              </p>
            </div>
          </div>
          <Badge className={`text-xs ${co2Rating.color}`} data-testid={`vehicle-co2-rating-${vehicle.id}`}>
            {co2Rating.label}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2">
            <Users className="text-muted-foreground" size={16} />
            <span className="text-sm">
              <span className="font-medium" data-testid={`vehicle-seats-${vehicle.id}`}>
                {vehicle.seats}
              </span> seats
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Fuel className="text-muted-foreground" size={16} />
            <span className="text-sm">
              <span className="font-medium" data-testid={`vehicle-mileage-${vehicle.id}`}>
                {vehicle.mileage}
              </span> km/l
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="text-xs text-muted-foreground mb-1">CO₂ Emissions</div>
          <div className="text-sm font-medium" data-testid={`vehicle-co2-${vehicle.id}`}>
            {vehicle.co2PerKm} g/km
          </div>
        </div>

        {vehicle.registrationNumber && (
          <div className="mb-4">
            <div className="text-xs text-muted-foreground mb-1">Registration</div>
            <div className="text-sm font-medium" data-testid={`vehicle-registration-${vehicle.id}`}>
              {vehicle.registrationNumber}
            </div>
          </div>
        )}

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            data-testid={`button-edit-vehicle-${vehicle.id}`}
          >
            <Edit size={14} className="mr-1" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={deleteVehicleMutation.isPending}
            className="text-destructive hover:text-destructive"
            data-testid={`button-delete-vehicle-${vehicle.id}`}
          >
            {deleteVehicleMutation.isPending ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Trash2 size={14} />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
