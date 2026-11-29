import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";

export default function PrivateRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center py-16" role="status">
        <span
          aria-hidden="true"
          className="h-2 w-40 animate-pulse rounded-full bg-stone-300"
        />
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
