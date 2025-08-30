import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { User, InsertUser, LoginData } from "@shared/schema";

const TOKEN_KEY = "rideshare_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

export const useAuth = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: authData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    enabled: !!getToken(),
    retry: false,
  });

const loginMutation = useMutation({
  mutationFn: async (data: LoginData) => {
    const response = await apiRequest(
      "POST",
      "http://localhost:8080/api/users/login",
      { "email": data.username, "password": data.password }
    );

    // backend sends plain string, not JSON
    return response.text();
  },
  onSuccess: (message) => {
    console.log(message); // "Login successful! Welcome, 2"
    
    // ✅ Navigate to dashboard after success
    setLocation("/dashboard");

    toast({
      title: "Welcome back!",
      description: message,
    });
  },
  onError: (error: any) => {
    toast({
      variant: "destructive",
      title: "Login failed",
      description: error.message || "Invalid credentials",
    });
  },
});

  const signupMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const response = await apiRequest("POST", "/api/auth/signup", data);
      return response.json();
    },
    onSuccess: (data) => {
      setToken(data.token);
      queryClient.setQueryData(["/api/auth/me"], { user: data.user });
      toast({
        title: "Account created!",
        description: "Welcome to RideShare. Start sharing rides to help the environment!",
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Signup failed",
        description: error.message || "Failed to create account",
      });
    },
  });

  const logout = () => {
    removeToken();
    queryClient.clear();
    setLocation("/login");
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  return {
    user: (authData as { user: User } | undefined)?.user,
    isLoading,
    login: loginMutation.mutate,
    signup: signupMutation.mutate,
    logout,
    isLoginPending: loginMutation.isPending,
    isSignupPending: signupMutation.isPending,
  };
};
