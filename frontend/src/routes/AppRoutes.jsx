import { Routes, Route } from "react-router-dom";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

import Accueil from "../pages/Accueil";
import Catalogue from "../pages/Catalogue";
import Connexion from "../pages/Connexion";
import NonAutorise from "../pages/NonAutorise";
import AdminDashboard from "../pages/admin/Dashboard";
import ClientEspace from "../pages/client/Espace";
import ConvoyeurEspace from "../pages/convoyeur/Espace";
import CoAdminEspace from "../pages/co_admin/Espace";
import VoitureDetail from "../pages/VoitureDetail";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Routes publiques */}
        <Route path="/" element={<Accueil />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/non-autorise" element={<NonAutorise />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/voitures/:id" element={<VoitureDetail />} />

        {/* Routes protégées par rôle */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route element={<ProtectedRoute roles={["client"]} />}>
          <Route path="/client" element={<ClientEspace />} />
        </Route>
        <Route element={<ProtectedRoute roles={["convoyeur"]} />}>
          <Route path="/convoyeur" element={<ConvoyeurEspace />} />
        </Route>
        <Route element={<ProtectedRoute roles={["co_admin", "admin"]} />}>
          <Route path="/co-admin" element={<CoAdminEspace />} />
        </Route>
      </Route>
    </Routes>
  );
}
