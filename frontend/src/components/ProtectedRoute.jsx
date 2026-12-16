import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Usage : <Route element={<ProtectedRoute roles={["admin"]} />}> ... </Route>
// Attention : cela protège seulement l'affichage. La vraie sécurité est dans le backend.
export default function ProtectedRoute({ roles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/non-autorise" replace />;
  }
  return <Outlet />;
}
