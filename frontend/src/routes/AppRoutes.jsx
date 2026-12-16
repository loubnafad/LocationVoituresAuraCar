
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
import TestLogin from "../pages/TestLogin";

// Importer Register seulement après avoir créé ce fichier
// import Register from "../pages/Register";

export default function AppRoutes() {

  return (
    <Routes>

      <Route element={<Layout />}>

        {/* Routes publiques */}
        <Route path="/" element={<Accueil />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/connexion" element={<Connexion />} />
        {/* <Route path="/register" element={<Register />} /> */}
        <Route path="/non-autorise" element={<NonAutorise />} />

        {/* Espace Admin */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Espace Client */}
        <Route element={<ProtectedRoute roles={["client"]} />}>
          <Route path="/client" element={<ClientEspace />} />
        </Route>

        {/* Espace Convoyeur */}
        <Route element={<ProtectedRoute roles={["convoyeur"]} />}>
          <Route path="/convoyeur" element={<ConvoyeurEspace />} />
        </Route>

        {/* Espace Co-admin et Admin */}
        <Route element={<ProtectedRoute roles={["co_admin", "admin"]} />}>
          <Route path="/co-admin" element={<CoAdminEspace />} />
        </Route>

      </Route>

      {/* Page de test */}
      <Route path="/test-login" element={<TestLogin />} />

    </Routes>
  );
}
