import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Phone, Save, Star, Leaf, Car, Award } from "lucide-react";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { apiService, type User as UserType } from "@/services/apiService";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      return api.put(`/api/users/${user?.id}`, data);
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/auth/me"], { user: updatedUser });
      toast({
        title: "Profile updated!",
        description: "Your profile has been successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message || "Failed to update profile",
      });
    },
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-profile-title">
          Profile Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your account information and track your environmental impact
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Information */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Avatar Section */}
                <div className="flex items-center space-x-4">
                  <Avatar className="w-20 h-20">
                    <AvatarFallback className="text-lg font-semibold">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-medium text-foreground" data-testid="text-user-name">
                      {user.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <Star className="w-4 h-4 text-accent fill-current" />
                      <span className="text-sm font-medium" data-testid="text-user-rating">
                        {user.rating}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                      <Input
                        id="name"
                        {...form.register("name")}
                        className="pl-10"
                        data-testid="input-name"
                      />
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                    </div>
                    {form.formState.errors.name && (
                      <p className="text-sm text-destructive" data-testid="error-name">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        {...form.register("email")}
                        className="pl-10"
                        data-testid="input-email"
                      />
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                    </div>
                    {form.formState.errors.email && (
                      <p className="text-sm text-destructive" data-testid="error-email">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Input
                        id="phone"
                        {...form.register("phone")}
                        className="pl-10"
                        placeholder="Optional"
                        data-testid="input-phone"
                      />
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                    </div>
                    {form.formState.errors.phone && (
                      <p className="text-sm text-destructive" data-testid="error-phone">
                        {form.formState.errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Username</Label>
                    <Input
                      value={user.username}
                      disabled
                      className="bg-muted"
                      data-testid="input-username-disabled"
                    />
                    <p className="text-xs text-muted-foreground">
                      Username cannot be changed
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2" size={16} />
                      Save Changes
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Statistics & Achievements */}
        <div className="space-y-6">
          
          {/* Eco Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Leaf className="mr-2 text-chart-1" size={20} />
                Eco Impact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-chart-1" data-testid="text-co2-saved">
                  {user.co2Saved} kg
                </div>
                <p className="text-sm text-muted-foreground">CO₂ Saved</p>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-accent" data-testid="text-money-saved">
                  ₹{user.moneySaved}
                </div>
                <p className="text-sm text-muted-foreground">Money Saved</p>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-foreground" data-testid="text-total-rides">
                  {user.totalRides}
                </div>
                <p className="text-sm text-muted-foreground">Total Rides</p>
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="mr-2 text-accent" size={20} />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center">
                    <Leaf className="w-4 h-4 text-chart-1" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Eco Warrior</p>
                    <p className="text-xs text-muted-foreground">50+ kg CO₂ saved</p>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-chart-1/10 text-chart-1" data-testid="badge-eco-warrior">
                  Earned
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                    <Car className="w-4 h-4 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Frequent Rider</p>
                    <p className="text-xs text-muted-foreground">20+ rides completed</p>
                  </div>
                </div>
                <Badge 
                  variant={(user.totalRides || 0) >= 20 ? "secondary" : "outline"} 
                  className={(user.totalRides || 0) >= 20 ? "bg-secondary/10 text-secondary" : ""}
                  data-testid="badge-frequent-rider"
                >
                  {(user.totalRides || 0) >= 20 ? "Earned" : "In Progress"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                    <Star className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">5-Star Hero</p>
                    <p className="text-xs text-muted-foreground">4.5+ rating</p>
                  </div>
                </div>
                <Badge 
                  variant={parseFloat(user.rating || "0") >= 4.5 ? "secondary" : "outline"}
                  className={parseFloat(user.rating || "0") >= 4.5 ? "bg-accent/10 text-accent" : ""}
                  data-testid="badge-five-star"
                >
                  {parseFloat(user.rating || "0") >= 4.5 ? "Earned" : "In Progress"}
                </Badge>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
