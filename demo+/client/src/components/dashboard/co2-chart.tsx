import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaf, Award } from "lucide-react";
import type { User } from "@shared/schema";

interface CO2ChartProps {
  user: User;
}

export default function CO2Chart({ user }: CO2ChartProps) {
  // Generate sample data for the chart
  const chartData = [
    { day: "Mon", value: 60 },
    { day: "Tue", value: 80 },
    { day: "Wed", value: 45 },
    { day: "Thu", value: 90 },
    { day: "Fri", value: 70 },
    { day: "Sat", value: 85 },
    { day: "Sun", value: 95 },
  ];

  const maxValue = Math.max(...chartData.map(d => d.value));

  // Calculate impact metrics
  const treesEquivalent = Math.floor(parseFloat(user.co2Saved || "0") / 20 * 42);
  const distanceShared = Math.floor(parseFloat(user.co2Saved || "0") * 5); // Approximate km
  const fuelSaved = Math.floor(parseFloat(user.co2Saved || "0") * 0.7); // Approximate liters

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Environmental Impact</CardTitle>
          <Select defaultValue="week">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* CO₂ Savings Chart */}
        <div>
          <div className="flex items-end justify-between h-32 mb-2" data-testid="co2-chart">
            {chartData.map((data, index) => (
              <div
                key={data.day}
                className="chart-bar bg-chart-1 w-8 rounded-t cursor-pointer"
                style={{ height: `${(data.value / maxValue) * 100}%` }}
                title={`${data.day}: ${data.value}% of weekly goal`}
                data-testid={`chart-bar-${index}`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            {chartData.map((data) => (
              <span key={data.day}>{data.day}</span>
            ))}
          </div>
        </div>

        {/* Impact Metrics */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Trees Equivalent</span>
            <span className="font-medium text-chart-1" data-testid="text-trees-equivalent">
              {treesEquivalent} 🌳
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Distance Shared</span>
            <span className="font-medium text-foreground" data-testid="text-distance-shared">
              {distanceShared.toLocaleString()} km
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Fuel Saved</span>
            <span className="font-medium text-accent" data-testid="text-fuel-saved">
              {fuelSaved} liters
            </span>
          </div>
        </div>

        {/* Eco Badge */}
        <div className="p-3 bg-chart-1/10 rounded-lg border border-chart-1/20">
          <div className="flex items-center space-x-2 mb-1">
            <Award className="text-chart-1" size={16} />
            <span className="font-medium text-chart-1">Eco Warrior Badge</span>
          </div>
          <p className="text-xs text-muted-foreground" data-testid="text-eco-badge">
            You've saved more CO₂ than 85% of users this month!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
