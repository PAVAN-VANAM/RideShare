import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertVehicleSchema, type InsertVehicle } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, X } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { api } from "@/lib/api";
import React from "react";

interface AddVehicleFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AddVehicleForm({ onSuccess, onCancel }: AddVehicleFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addVehicleMutation = useMutation({
    mutationFn: async (data: InsertVehicle) => {
      return api.post("/api/vehicles", data);
    },
    onSuccess: () => {
      toast({
        title: "Vehicle added successfully!",
        description: "Your vehicle is now available for ride sharing.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to add vehicle",
        description: error.message || "Something went wrong",
      });
    },
  });

  const form = useForm<InsertVehicle>({
    resolver: zodResolver(insertVehicleSchema),
    defaultValues: {
      model: "",
      type: "",
      fuelType: "",
      seats: 4,
      mileage: "15",
      co2PerKm: "120",
      registrationNumber: "",
    },
  });

  const onSubmit = (data: any) => {
    addVehicleMutation.mutate(data);
  };

  // Calculate CO2 emissions based on fuel type and mileage
  const calculateCO2 = (fuelType: string, mileage: number) => {
    if (!fuelType || !mileage) return 120;
    
    const emissionFactors = {
      petrol: 2.31, // kg CO2 per liter
      diesel: 2.68,
      cng: 1.80,
      electric: 0.5, // Considering grid mix
      hybrid: 1.50,
    };
    
    const factor = emissionFactors[fuelType.toLowerCase() as keyof typeof emissionFactors] || 2.31;
    return Math.round((factor * 1000) / mileage); // g/km
  };

  const watchedFuelType = form.watch("fuelType");
  const watchedMileage = form.watch("mileage");

  // Auto-calculate CO2 when fuel type or mileage changes
  React.useEffect(() => {
    if (watchedFuelType && watchedMileage) {
      const co2 = calculateCO2(watchedFuelType, parseFloat(watchedMileage));
      form.setValue("co2PerKm", co2.toString());
    }
  }, [watchedFuelType, watchedMileage, form]);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      
      {/* Vehicle Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="model">Vehicle Model</Label>
          <Input
            id="model"
            placeholder="e.g., Honda City, Maruti Swift"
            {...form.register("model")}
            data-testid="input-vehicle-model"
          />
          {form.formState.errors.model && (
            <p className="text-sm text-destructive" data-testid="error-vehicle-model">
              {form.formState.errors.model.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Vehicle Type</Label>
          <Select onValueChange={(value) => form.setValue("type", value)}>
            <SelectTrigger data-testid="select-vehicle-type">
              <SelectValue placeholder="Select vehicle type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Car</SelectItem>
              <SelectItem value="motorcycle">Motorcycle</SelectItem>
              <SelectItem value="suv">SUV</SelectItem>
              <SelectItem value="hatchback">Hatchback</SelectItem>
              <SelectItem value="sedan">Sedan</SelectItem>
            </SelectContent>
          </Select>
          {form.formState.errors.type && (
            <p className="text-sm text-destructive" data-testid="error-vehicle-type">
              {form.formState.errors.type.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="fuelType">Fuel Type</Label>
          <Select onValueChange={(value) => form.setValue("fuelType", value)}>
            <SelectTrigger data-testid="select-fuel-type">
              <SelectValue placeholder="Select fuel type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="petrol">Petrol</SelectItem>
              <SelectItem value="diesel">Diesel</SelectItem>
              <SelectItem value="cng">CNG</SelectItem>
              <SelectItem value="electric">Electric</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
          {form.formState.errors.fuelType && (
            <p className="text-sm text-destructive" data-testid="error-fuel-type">
              {form.formState.errors.fuelType.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="seats">Number of Seats</Label>
          <Select onValueChange={(value) => form.setValue("seats", parseInt(value))}>
            <SelectTrigger data-testid="select-vehicle-seats">
              <SelectValue placeholder="Select seats" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 Seats</SelectItem>
              <SelectItem value="4">4 Seats</SelectItem>
              <SelectItem value="5">5 Seats</SelectItem>
              <SelectItem value="7">7 Seats</SelectItem>
              <SelectItem value="8">8 Seats</SelectItem>
            </SelectContent>
          </Select>
          {form.formState.errors.seats && (
            <p className="text-sm text-destructive" data-testid="error-vehicle-seats">
              {form.formState.errors.seats.message}
            </p>
          )}
        </div>
      </div>

      {/* Performance & Environmental */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="mileage">Mileage (km/l)</Label>
          <Input
            id="mileage"
            type="number"
            step="0.1"
            min="1"
            placeholder="15"
            {...form.register("mileage", { valueAsNumber: true })}
            data-testid="input-vehicle-mileage"
          />
          {form.formState.errors.mileage && (
            <p className="text-sm text-destructive" data-testid="error-vehicle-mileage">
              {form.formState.errors.mileage.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="co2PerKm">CO₂ Emissions (g/km)</Label>
          <Input
            id="co2PerKm"
            type="number"
            step="0.1"
            min="0"
            placeholder="120"
            {...form.register("co2PerKm", { valueAsNumber: true })}
            className="bg-muted"
            readOnly
            data-testid="input-vehicle-co2"
          />
          <p className="text-xs text-muted-foreground">
            Auto-calculated based on fuel type and mileage
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registrationNumber">Registration Number (Optional)</Label>
          <Input
            id="registrationNumber"
            placeholder="KA-01-AB-1234"
            {...form.register("registrationNumber")}
            data-testid="input-vehicle-registration"
          />
          {form.formState.errors.registrationNumber && (
            <p className="text-sm text-destructive" data-testid="error-vehicle-registration">
              {form.formState.errors.registrationNumber.message}
            </p>
          )}
        </div>
      </div>

      {/* Environmental Impact Preview */}
      {watchedFuelType && watchedMileage && (
        <div className="p-4 bg-chart-1/5 rounded-lg border border-chart-1/20">
          <h4 className="font-medium text-chart-1 mb-2">Environmental Impact</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">CO₂ Emissions:</span>
              <div className="font-medium">{form.watch("co2PerKm")} g/km</div>
            </div>
            <div>
              <span className="text-muted-foreground">Fuel Efficiency:</span>
              <div className="font-medium">{watchedMileage} km/l</div>
            </div>
            <div>
              <span className="text-muted-foreground">Eco Rating:</span>
              <div className="font-medium text-chart-1">
                {parseFloat(form.watch("co2PerKm") || "0") < 100 ? "Ultra Low" : 
                 parseFloat(form.watch("co2PerKm") || "0") < 150 ? "Low CO₂" : 
                 parseFloat(form.watch("co2PerKm") || "0") < 200 ? "Medium" : "High"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          disabled={addVehicleMutation.isPending}
          data-testid="button-cancel-vehicle"
        >
          <X className="mr-2" size={16} />
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={addVehicleMutation.isPending}
          data-testid="button-save-vehicle"
        >
          {addVehicleMutation.isPending ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Adding...
            </>
          ) : (
            <>
              <Save className="mr-2" size={16} />
              Add Vehicle
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
