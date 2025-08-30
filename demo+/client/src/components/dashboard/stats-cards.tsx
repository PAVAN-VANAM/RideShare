import { Card } from "@/components/ui/card";
import { Car, Leaf, Wallet, Star } from "lucide-react";
import type { User } from "@shared/schema";

interface StatsCardsProps {
  user: User;
}

export default function StatsCards({ user }: StatsCardsProps) {
  const statsData = [
    {
      title: "Total Rides",
      value: user.totalRides,
      icon: Car,
      color: "text-primary",
      bgColor: "bg-primary/10",
      testId: "stat-total-rides",
    },
    {
      title: "CO₂ Saved",
      value: `${user.co2Saved} kg`,
      icon: Leaf,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
      testId: "stat-co2-saved",
    },
    {
      title: "Money Saved",
      value: `₹${user.moneySaved}`,
      icon: Wallet,
      color: "text-accent",
      bgColor: "bg-accent/10",
      testId: "stat-money-saved",
    },
    {
      title: "Eco Rating",
      value: (
        <div className="flex items-center">
          <span className="text-2xl font-bold text-foreground mr-2">{user.rating}</span>
          <div className="flex text-accent">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={12}
                className={i < Math.floor(parseFloat(user.rating || "0")) ? "fill-current" : ""}
              />
            ))}
          </div>
        </div>
      ),
      icon: Star,
      color: "text-accent",
      bgColor: "bg-accent/10",
      testId: "stat-rating",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statsData.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{stat.title}</p>
                <div className="text-2xl font-bold" data-testid={stat.testId}>
                  {typeof stat.value === 'string' || typeof stat.value === 'number' 
                    ? stat.value 
                    : stat.value
                  }
                </div>
              </div>
              <div className={`w-12 h-12 ${stat.bgColor} rounded-full flex items-center justify-center`}>
                <Icon className={`${stat.color} text-lg`} size={20} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
