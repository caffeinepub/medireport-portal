import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AdminDashboard from "./components/AdminDashboard";
import LoginPage from "./components/LoginPage";
import PatientDashboard from "./components/PatientDashboard";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserRole } from "./hooks/useQueries";
import { UserRole } from "./hooks/useQueries";

const queryClient = new QueryClient();

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: role, isLoading: roleLoading } = useGetCallerUserRole();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <img
            src="/assets/generated/medical-logo-transparent.dim_200x200.png"
            alt="MediPortal"
            className="w-16 h-16 mx-auto"
          />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <img
            src="/assets/generated/medical-logo-transparent.dim_200x200.png"
            alt="MediPortal"
            className="w-16 h-16 mx-auto animate-pulse"
          />
          <p className="text-muted-foreground text-sm">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (role === UserRole.admin) {
    return <AdminDashboard />;
  }

  return <PatientDashboard />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
