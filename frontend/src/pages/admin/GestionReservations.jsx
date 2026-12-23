import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function formatDate(date) {
  if (!date) return "Non renseignée";
  return new Date(date).toLocaleDateString("fr-FR");
}

function formatMontant(montant) {
  return `${Number(montant || 0).toLocaleString("fr-FR")} DH`;
}

function getStatutStyle(statut) {
  switch (String(statut || "").toLowerCase()) {
    case "en_attente":
      return "bg-yellow-400/10 text-yellow-400 border-yellow-400/30";
    case "confirmee":
    case "confirmée":
      return "bg-emerald-400/10 text-emerald-400 border-emerald-400/30";
    case "annulee":
    case "annulée":
      return "bg-red-400/10 text-red-400 border-red-400/30";
    case "terminee":
    case "terminée":
      return "bg-blue-400/10 text-blue-400 border-blue-400/30";
    default:
      return "bg-white/10 text-gray-300 border-white/20";
  }
}

function GestionReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");

  const chargerReservations = async () => {
    try {
      setErreur("");

      const { data } = await api.get("/admin/reservations");

      const liste = Array.isArray(data)
        ? data
        : data.reservations || data.data || [];

      setReservations(liste);
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Impossible de charger les réservations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerReservations();
  }, []);

  const supprimerReservation = async (id) => {
    if (!window.confirm(`Supprimer la réservation #${id} ?`)) return;

    try {
      setErreur("");
      await api.delete(`/admin/reservations/${id}`);
      await chargerReservations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Impossible de supprimer la réservation."
      );
    }
  };

  const reservationsFiltrees = reservations.filter((reservation) => {
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};

    const statut = String(
      reservation.statutReservation || ""
    ).toLowerCase();

    const correspondStatut =
      filtre === "Tous" ||
      statut === filtre.toLowerCase();

    const texteRecherche = [
      reservation.id,
      reservation.codeSerie,
      client.nom,
      client.prenom,
      client.email,
      voiture.marque,
      voiture.modele,
      voiture.nom
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const correspondRecherche = texteRecherche.includes(
      recherche.toLowerCase()
    );

    return correspondStatut && correspondRecherche;
  });

  const nombreEnAttente = reservations.filter(
    (r) => String(r.statutReservation).toLowerCase() === "en_attente"
  ).length;

  const nombreConfirmees = reservations.filter(
    (r) => {
      const statut = String(r.statutReservation).toLowerCase();
      return statut === "confirmee" || statut === "confirmée";
    }
  ).length;

  const nombreAnnulees = reservations.filter(
    (r) => {
      const statut = String(r.statutReservation).toLowerCase();
      return statut === "annulee" || statut === "annulée";
    }
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1017] text-gray-300 flex items-center justify-center">
        Chargement des réservations...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1017] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-7">

        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-cyan-400 text-sm font-semibold mb-2">
              ESPACE ADMINISTRATEUR
            </p>

            <h1 className="text-3xl font-bold">
              Gestion des <span className="text-cyan-400">réservations</span>
            </h1>

            <p className="text-gray-400 mt-2">
              Consultez toutes les réservations effectuées par les clients.
            </p>
          </div>

          <Link
            to="/admin/reservations/nouvelle"
            className="ms-auto px-5 py-3 rounded-xl border border-cyan-400/50 text-cyan-400 font-bold hover:bg-cyan-400/10 transition"
          >
            Ajouter une réservation
          </Link>

          <button
            onClick={chargerReservations}
            className="px-5 py-3 rounded-xl bg-cyan-400 text-[#0B1017] font-bold hover:bg-cyan-300 transition"
          >
            Actualiser
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">

          <div className="bg-[#101823] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Total des réservations
            </p>
            <p className="text-3xl font-bold mt-2">
              {reservations.length}
            </p>
          </div>

          <div className="bg-[#101823] border border-yellow-400/20 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              En attente
            </p>
            <p className="text-3xl font-bold text-yellow-400 mt-2">
              {nombreEnAttente}
            </p>
          </div>

          <div className="bg-[#101823] border border-emerald-400/20 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Confirmées
            </p>
            <p className="text-3xl font-bold text-emerald-400 mt-2">
              {nombreConfirmees}
            </p>
          </div>

          <div className="bg-[#101823] border border-red-400/20 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Annulées
            </p>
            <p className="text-3xl font-bold text-red-400 mt-2">
              {nombreAnnulees}
            </p>
          </div>

        </div>

        {erreur && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4">
            {erreur}
          </div>
        )}

        <div className="bg-[#101823] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row gap-4">

          <input
            type="text"
            placeholder="Rechercher un client, une voiture, un code..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="flex-1 bg-[#0B1017] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-400"
          />

          <select
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            className="bg-[#0B1017] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-400"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="En_Attente">En attente</option>
            <option value="Confirmee">Confirmées</option>
            <option value="Annulee">Annulées</option>
          </select>

        </div>

        <div className="space-y-5">

          {reservationsFiltrees.length === 0 ? (
            <div className="bg-[#101823] border border-white/10 rounded-2xl p-10 text-center">
              <p className="text-gray-400">
                Aucune réservation trouvée.
              </p>
            </div>
          ) : (
            reservationsFiltrees.map((reservation) => {
              const client = reservation.client || {};
              const voiture = reservation.voiture || {};

              const nomClient = [
                client.prenom,
                client.nom
              ].filter(Boolean).join(" ");

              const nomVoiture =
                voiture.nom ||
                [voiture.marque, voiture.modele]
                  .filter(Boolean)
                  .join(" ") ||
                "Voiture non renseignée";

              return (
                <div
                  key={reservation.id}
                  className="bg-[#101823] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl"
                >

                  <div className="flex flex-wrap justify-between items-start gap-3 mb-5">

                    <div>
                      <p className="text-gray-500 text-xs">
                        RÉSERVATION
                      </p>

                      <h2 className="text-xl font-bold mt-1">
                        Réservation #{reservation.id}
                      </h2>

                      <p className="text-gray-400 text-sm mt-1">
                        Code : {reservation.codeSerie || "Non disponible"}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-2 rounded-full border text-xs font-semibold ${getStatutStyle(
                        reservation.statutReservation
                      )}`}
                    >
                      {reservation.statutReservation || "Inconnu"}
                    </span>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        CLIENT
                      </p>
                      <p className="font-semibold">
                        {nomClient || "Client non renseigné"}
                      </p>
                      <p className="text-gray-400 text-sm mt-1">
                        {client.email || ""}
                      </p>
                    </div>

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        VOITURE
                      </p>
                      <p className="font-semibold">
                        {nomVoiture}
                      </p>
                    </div>

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        PÉRIODE DE LOCATION
                      </p>
                      <p className="font-semibold">
                        {formatDate(reservation.dateDebut)}
                      </p>
                      <p className="text-gray-400 text-sm">
                        au {formatDate(reservation.dateFin)}
                      </p>
                    </div>

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        MONTANT TOTAL
                      </p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(reservation.montantTotal)}
                      </p>
                    </div>

                  </div>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        ACOMPTE
                      </p>
                      <p className="text-gray-300">
                        {formatMontant(reservation.montantAcompte)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        RESTANT À PAYER
                      </p>
                      <p className="text-gray-300">
                        {formatMontant(reservation.montantRestant)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        DATE DE LIVRAISON
                      </p>
                      <p className="text-gray-300">
                        {formatDate(reservation.dateLivraison)}
                      </p>
                    </div>

                  </div>

                  <div className="border-t border-white/10 mt-5 pt-4">
                    <p className="text-gray-500 text-xs mb-2">
                      ADRESSE DE LIVRAISON
                    </p>
                    <p className="text-gray-300 text-sm">
                      {[reservation.villeLivraison, reservation.adresseLivraison]
                        .filter(Boolean)
                        .join(" - ") || "Non renseignée"}
                    </p>
                    <button
                      onClick={() => supprimerReservation(reservation.id)}
                      className="mt-4 px-4 py-2 rounded-xl border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition"
                    >
                      Supprimer
                    </button>
                  </div>

                </div>
              );
            })
          )}

        </div>
      </div>
    </div>
  );
}

export default GestionReservations;