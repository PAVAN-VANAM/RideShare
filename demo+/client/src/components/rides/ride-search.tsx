import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { searchRideSchema, type SearchRideData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Flag, Search } from "lucide-react";

interface RideSearchProps {
  onSearch: (data: SearchRideData) => void;
}

export default function RideSearch({ onSearch }: RideSearchProps) {
  const form = useForm<SearchRideData>({
    resolver: zodResolver(searchRideSchema),
    defaultValues: {
      source: "",
      destination: "",
      date: new Date().toISOString().split('T')[0],
      passengers: 1,
    },
  });

  const onSubmit = (data: SearchRideData) => {
    onSearch(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="source">From</Label>
        <div className="relative">
          <Input
            id="source"
            placeholder="Enter pickup location"
            {...form.register("source")}
            className="pl-10"
            data-testid="input-search-source"
          />
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
        </div>
        {form.formState.errors.source && (
          <p className="text-sm text-destructive" data-testid="error-search-source">
            {form.formState.errors.source.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="destination">To</Label>
        <div className="relative">
          <Input
            id="destination"
            placeholder="Enter destination"
            {...form.register("destination")}
            className="pl-10"
            data-testid="input-search-destination"
          />
          <Flag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
        </div>
        {form.formState.errors.destination && (
          <p className="text-sm text-destructive" data-testid="error-search-destination">
            {form.formState.errors.destination.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          {...form.register("date")}
          min={new Date().toISOString().split('T')[0]}
          data-testid="input-search-date"
        />
        {form.formState.errors.date && (
          <p className="text-sm text-destructive" data-testid="error-search-date">
            {form.formState.errors.date.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="passengers">Passengers</Label>
        <Select onValueChange={(value) => form.setValue("passengers", parseInt(value))}>
          <SelectTrigger data-testid="select-search-passengers">
            <SelectValue placeholder="Select passengers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 Passenger</SelectItem>
            <SelectItem value="2">2 Passengers</SelectItem>
            <SelectItem value="3">3 Passengers</SelectItem>
            <SelectItem value="4">4 Passengers</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.passengers && (
          <p className="text-sm text-destructive" data-testid="error-search-passengers">
            {form.formState.errors.passengers.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        data-testid="button-search-rides"
      >
        <Search className="mr-2" size={16} />
        Search Rides
      </Button>
    </form>
  );
}
