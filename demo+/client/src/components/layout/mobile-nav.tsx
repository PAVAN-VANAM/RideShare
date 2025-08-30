import { Link, useLocation } from "wouter";
import { Home, Search, Plus, Car, User } from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", icon: Home, label: "Dashboard" },
    { href: "/find-ride", icon: Search, label: "Find" },
    { href: "/share-ride", icon: Plus, label: "Share" },
    { href: "/vehicles", icon: Car, label: "Vehicles" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-2 px-3 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
              data-testid={`mobile-link-${item.href.replace('/', '')}`}
            >
              <Icon className="text-lg" size={20} />
              <span className="text-xs font-medium mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
