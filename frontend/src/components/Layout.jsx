import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Chemin de l'espace de chaque rôle
const ESPACES = {
  admin: "/admin",
  client: "/client",
  co_admin: "/co-admin",
  convoyeur: "/convoyeur",
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between p-4 shadow">
        <Link to="/" className="font-bold">Location Voitures</Link>
        <nav className="flex gap-4">
          <Link to="/catalogue">Catalogue</Link>
          {user ? (
            <>
              <Link to={ESPACES[user.role]}>Mon espace</Link>
              <button onClick={handleLogout}>Déconnexion</button>
            </>
          ) : (
            <Link to="/connexion">Connexion</Link>
          )}
        </nav>
      </header>
      <main className="flex-1 p-4"><Outlet /></main>
      <footer className="p-4 text-center text-sm">© Location Voitures</footer>
    </div>
  );
}
