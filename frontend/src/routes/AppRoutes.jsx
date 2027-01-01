import { Routes, Route } from "react-router-dom";

import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

import Candidature from "../pages/Candidature";
import Reservation from "../pages/Reservation";

// Pages publiques
import Accueil from "../pages/Accueil";
import Catalogue from "../pages/Catalogue";
import Connexion from "../pages/Connexion";
import Inscription from "../pages/Inscription";
import NonAutorise from "../pages/NonAutorise";
import VoitureDetail from "../pages/VoitureDetail";

// Pages Admin
import AdminDashboard from "../pages/admin/Dashboard";
import GestionVoitures from "../pages/admin/GestionVoitures";
import AdminAnnulations from "../pages/admin/AdminAnnulations";
import GestionReservations from "../pages/admin/GestionReservations";
import ReservationForm from "../pages/admin/ReservationForm";
import GestionCodesPromo from "../pages/admin/GestionCodesPromo";
import GestionPaiements from "../pages/admin/GestionPaiements";
import AdminLayout from "../components/admin/AdminLayout";
import SectionAdmin from "../pages/admin/SectionAdmin";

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
          <Route
            path="/convoyeur/livraisons"
            element={<ConvoyeurLivraisons />}
          />
        </Route>

        {/* Espace Co-admin */}
        <Route element={<ProtectedRoute roles={["co_admin", "admin"]} />}>
          <Route path="/co-admin" element={<CoAdminEspace />} />
          <Route path="/co-admin/candidatures" element={<Candidatures />} />
          <Route path="/co-admin/livraisons" element={<Livraisons />} />
        </Route>
      </Route>

      {/* Accès co-admin réservé aux gestions de ta tâche */}
      <Route element={<ProtectedRoute roles={["co_admin"]} />}>
        <Route
          path="/co-admin/reservations"
          element={<GestionReservations />}
        />
        <Route path="/co-admin/paiements" element={<GestionPaiements />} />
        <Route
          path="/co-admin/annulations"
          element={<AdminAnnulations />}
        />
        <Route
          path="/co-admin/remboursements"
          element={<AdminAnnulations remboursementsSeulement />}
        />
      </Route>

      {/* Espace Admin avec son menu latéral */}
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="voitures" element={<GestionVoitures />} />
          <Route path="reservations" element={<GestionReservations />} />
          <Route
            path="reservations/nouvelle"
            element={<ReservationForm />}
          />
          <Route path="paiements" element={<GestionPaiements />} />
          <Route path="annulations" element={<AdminAnnulations />} />
          <Route path="livraisons" element={<Livraisons />} />
          <Route
            path="demandes"
            element={<SectionAdmin cle="demandes" />}
          />
          <Route path="codes-promo" element={<GestionCodesPromo />} />
          <Route path="candidatures" element={<Candidatures />} />
          <Route
            path="convoyeurs"
            element={<SectionAdmin cle="convoyeurs" />}
          />
          <Route path="clients" element={<SectionAdmin cle="clients" />} />
          <Route
            path="co-admin"
            element={<SectionAdmin cle="coadmin" />}
          />
        </Route>
      </Route>
    </Routes>
  );
}