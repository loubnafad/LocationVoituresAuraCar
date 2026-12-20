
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
import GestionVoitures from "../pages/admin/GestionVoitures";
import Inscription from "../pages/Inscription";

// Importer Register seulement après avoir créé ce fichier

export default function AppRoutes() {

  return (
    <Routes>

      <Route element={<Layout />}>

        {/* Routes publiques */}
        <Route path="/" element={<Accueil />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/non-autorise" element={<NonAutorise />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/voitures/:id" element={<VoitureDetail />} />

        {/* Espace Admin */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/voitures" element={<GestionVoitures />} />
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

    </Routes>
  );
}
