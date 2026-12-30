import { Route, Routes } from "react-router-dom";

import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

import Accueil from "../pages/Accueil";
import Catalogue from "../pages/Catalogue";
import Connexion from "../pages/Connexion";
import NonAutorise from "../pages/NonAutorise";
import VoitureDetail from "../pages/VoitureDetail";
import Reservation from "../pages/Reservation";

import AdminDashboard from "../pages/admin/Dashboard";
import GestionVoitures from "../pages/admin/GestionVoitures";
import AdminAnnulations from "../pages/admin/AdminAnnulations";
import GestionReservations from "../pages/admin/GestionReservations";
import GestionPaiements from "../pages/admin/GestionPaiements";

import ClientEspace from "../pages/client/Espace";
import ClientReservations from "../pages/client/Reservations";
import Paiements from "../pages/client/Paiements";
import Profil from "../pages/client/Profil";

import ConvoyeurEspace from "../pages/convoyeur/Espace";
import CoAdminEspace from "../pages/co_admin/Espace";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Accueil />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/non-autorise" element={<NonAutorise />} />
        <Route path="/voitures/:id" element={<VoitureDetail />} />
        <Route path="/reservation/:id" element={<Reservation />} />

        {/* Admin uniquement */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/voitures" element={<GestionVoitures />} />
        </Route>

        {/* Admin et co-admin : ta tâche de gestion */}
        <Route
          element={
            <ProtectedRoute roles={["admin", "co_admin"]} />
          }
        >
          <Route
            path="/admin/annulations"
            element={<AdminAnnulations />}
          />
          <Route
            path="/admin/reservations"
            element={<GestionReservations />}
          />
          <Route
            path="/admin/paiements"
            element={<GestionPaiements />}
          />
        </Route>

        {/* Client */}
        <Route element={<ProtectedRoute roles={["client"]} />}>
          <Route path="/client" element={<ClientEspace />} />
          <Route
            path="/client/reservations"
            element={<ClientReservations />}
          />
          <Route path="/client/paiements" element={<Paiements />} />
          <Route path="/client/profil" element={<Profil />} />
        </Route>

        {/* Convoyeur */}
        <Route element={<ProtectedRoute roles={["convoyeur"]} />}>
          <Route path="/convoyeur" element={<ConvoyeurEspace />} />
        </Route>

        {/* Accueil co-admin */}
        <Route
          element={
            <ProtectedRoute roles={["co_admin", "admin"]} />
          }
        >
          <Route path="/co-admin" element={<CoAdminEspace />} />
        </Route>
      </Route>
    </Routes>
  );
}