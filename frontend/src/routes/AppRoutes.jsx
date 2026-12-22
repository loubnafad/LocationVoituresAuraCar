
import { Routes, Route } from "react-router-dom";

import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

// Pages publiques
import Accueil from "../pages/Accueil";
import Catalogue from "../pages/Catalogue";
import Connexion from "../pages/Connexion";
import Inscription from "../pages/Inscription";
import NonAutorise from "../pages/NonAutorise";
import VoitureDetail from "../pages/VoitureDetail";
import Candidature from "../pages/Candidature";
import Reservation from "../pages/Reservation";

// Pages Admin
import AdminDashboard from "../pages/admin/Dashboard";
import GestionVoitures from "../pages/admin/GestionVoitures";
import CodesPromo from "../pages/admin/CodesPromo";
import AdminAnnulations from "../pages/admin/AdminAnnulations";
import GestionReservations from "../pages/admin/GestionReservations";
import GestionPaiements from "../pages/admin/GestionPaiements";

// Pages Client
import ClientEspace from "../pages/client/Espace";
import Fidelite from "../pages/client/Fidelite";
import CodesPromoClient from "../pages/client/CodesPromo";
import ClientReservations from "../pages/client/Reservations";
import Paiements from "../pages/client/Paiements";
import Profil from "../pages/client/Profil";

// Pages Convoyeur
import ConvoyeurEspace from "../pages/convoyeur/Espace";
import ConvoyeurLivraisons from "../pages/convoyeur/Livraisons";

// Pages Co-admin
import CoAdminEspace from "../pages/co_admin/Espace";
import Candidatures from "../pages/co_admin/Candidatures";
import Livraisons from "../pages/co_admin/Livraisons";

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
        <Route path="/voitures/:id" element={<VoitureDetail />} />
        <Route path="/candidature" element={<Candidature />} />
        <Route path="/reservation/:id" element={<Reservation />} />

        {/* Espace Admin */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/voitures" element={<GestionVoitures />} />
          <Route path="/admin/candidatures" element={<Candidatures />} />
          <Route path="/admin/livraisons" element={<Livraisons />} />
          <Route path="/admin/codes-promo" element={<CodesPromo />} />
          <Route path="/admin/annulations" element={<AdminAnnulations />} />
          <Route path="/admin/reservations" element={<GestionReservations />} />
          <Route path="/admin/paiements" element={<GestionPaiements />} />
        </Route>

        {/* Espace Client */}
        <Route element={<ProtectedRoute roles={["client"]} />}>
          <Route path="/client" element={<ClientEspace />} />
          <Route path="/client/fidelite" element={<Fidelite />} />
          <Route path="/client/codes-promo" element={<CodesPromoClient />} />
          <Route path="/client/reservations" element={<ClientReservations />} />
          <Route path="/client/paiements" element={<Paiements />} />
          <Route path="/client/profil" element={<Profil />} />
        </Route>

        {/* Espace Convoyeur */}
        <Route element={<ProtectedRoute roles={["convoyeur"]} />}>
          <Route path="/convoyeur" element={<ConvoyeurEspace />} />
          <Route path="/convoyeur/livraisons" element={<ConvoyeurLivraisons />} />
        </Route>

        {/* Espace Co-admin et Admin */}
        <Route element={<ProtectedRoute roles={["co_admin", "admin"]} />}>
          <Route path="/co-admin" element={<CoAdminEspace />} />
          <Route path="/co-admin/candidatures" element={<Candidatures />} />
          <Route path="/co-admin/livraisons" element={<Livraisons />} />
        </Route>
      </Route>
    </Routes>
  );
}
