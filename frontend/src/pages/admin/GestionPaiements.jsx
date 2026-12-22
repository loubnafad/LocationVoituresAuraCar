
import { useEffect, useState } from "react";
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
    case "accepte":
    case "accepté":
      return "bg-emerald-400/10 text-emerald-400 border-emerald-400/30";
    case "refuse":
    case "refusé":
      return "bg-red-400/10 text-red-400 border-red-400/30";
    default:
      return "bg-white/10 text-gray-300 border-white/20";
  }
}

function GestionPaiements() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [traitement, setTraitement] = useState(null);

  const chargerPaiements = async () => {
    try {
      setErreur("");

      const { data } = await api.get("/admin/paiements");

      const liste = Array.isArray(data)
        ? data
        : data.paiements || data.data || [];

      setPaiements(liste);
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Impossible de charger les paiements."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerPaiements();
  }, []);

  const traiterPaiement = async (id, action) => {
    const confirmation = window.confirm(
      action === "confirmer"
        ? "Voulez-vous vraiment accepter ce paiement ?"
        : "Voulez-vous vraiment refuser ce paiement ?"
    );

    if (!confirmation) return;

    try {
      setTraitement(id);
      setErreur("");
      setMessage("");

      const { data } = await api.patch(
        `/admin/paiements/${id}/${action}`
      );

      setMessage(
        data.message ||
        "Le paiement a été traité avec succès."
      );

      await chargerPaiements();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Impossible de traiter ce paiement."
      );
    } finally {
      setTraitement(null);
    }
  };

  const paiementsFiltres = paiements.filter((paiement) => {
    const reservation = paiement.reservation || {};
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};

    const statut = String(
      paiement.statutPaiement || ""
    ).toLowerCase();

    const correspondStatut =
      filtre === "Tous" ||
      statut === filtre.toLowerCase();

    const nomClient = [
      client.prenom,
      client.nom
    ].filter(Boolean).join(" ");

    const nomVoiture = [
      voiture.marque,
      voiture.modele,
      voiture.nom
    ].filter(Boolean).join(" ");

    const texteRecherche = [
      paiement.id,
      paiement.id_reservation,
      paiement.modePaiement,
      paiement.referenceCMI,
      nomClient,
      client.email,
      nomVoiture,
      reservation.codeSerie
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const correspondRecherche = texteRecherche.includes(
      recherche.toLowerCase()
    );

    return correspondStatut && correspondRecherche;
  });

  const nombreEnAttente = paiements.filter(
    (p) => String(p.statutPaiement).toLowerCase() === "en_attente"
  ).length;

  const nombreAcceptes = paiements.filter(
    (p) => {
      const statut = String(p.statutPaiement).toLowerCase();
      return statut === "accepte" || statut === "accepté";
    }
  ).length;

  const nombreRefuses = paiements.filter(
    (p) => {
      const statut = String(p.statutPaiement).toLowerCase();
      return statut === "refuse" || statut === "refusé";
    }
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1017] text-gray-300 flex items-center justify-center">
        Chargement des paiements...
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
              Gestion des <span className="text-cyan-400">paiements</span>
            </h1>

            <p className="text-gray-400 mt-2">
              Consultez et gérez les demandes de paiement des clients.
            </p>
          </div>

          <button
            onClick={chargerPaiements}
            className="px-5 py-3 rounded-xl bg-cyan-400 text-[#0B1017] font-bold hover:bg-cyan-300 transition"
          >
            Actualiser
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">

          <div className="bg-[#101823] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Total des paiements
            </p>
            <p className="text-3xl font-bold mt-2">
              {paiements.length}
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
              Acceptés
            </p>
            <p className="text-3xl font-bold text-emerald-400 mt-2">
              {nombreAcceptes}
            </p>
          </div>

          <div className="bg-[#101823] border border-red-400/20 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Refusés
            </p>
            <p className="text-3xl font-bold text-red-400 mt-2">
              {nombreRefuses}
            </p>
          </div>

        </div>

        {erreur && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4">
            {erreur}
          </div>
        )}

        {message && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl p-4">
            {message}
          </div>
        )}

        <div className="bg-[#101823] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row gap-4">

          <input
            type="text"
            placeholder="Rechercher un client, une voiture, une réservation..."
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
            <option value="Accepte">Acceptés</option>
            <option value="Refuse">Refusés</option>
          </select>

        </div>

        <div className="space-y-5">

          {paiementsFiltres.length === 0 ? (
            <div className="bg-[#101823] border border-white/10 rounded-2xl p-10 text-center">
              <p className="text-gray-400">
                Aucun paiement trouvé.
              </p>
            </div>
          ) : (
            paiementsFiltres.map((paiement) => {
              const reservation = paiement.reservation || {};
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

              const statut = String(
                paiement.statutPaiement || ""
              ).toLowerCase();

              const statutReservation = String(
                reservation.statutReservation || ""
              ).toLowerCase();

              const estEnAttente = statut === "en_attente";

              const reservationAnnulee =
                statutReservation === "annulee" ||
                statutReservation === "annulée";

              const peutAccepter =
                estEnAttente && !reservationAnnulee;

              return (
                <div
                  key={paiement.id}
                  className="bg-[#101823] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl"
                >

                  <div className="flex flex-wrap justify-between items-start gap-3 mb-5">

                    <div>
                      <p className="text-gray-500 text-xs">
                        PAIEMENT
                      </p>

                      <h2 className="text-xl font-bold mt-1">
                        Paiement #{paiement.id}
                      </h2>

                      <p className="text-gray-400 text-sm mt-1">
                        Réservation #{paiement.id_reservation}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-2 rounded-full border text-xs font-semibold ${getStatutStyle(
                        paiement.statutPaiement
                      )}`}
                    >
                      {paiement.statutPaiement || "Inconnu"}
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
                      <p className="text-gray-400 text-sm mt-1">
                        Code : {reservation.codeSerie || "Non disponible"}
                      </p>
                    </div>

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        MONTANT DU PAIEMENT
                      </p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(paiement.montant)}
                      </p>
                    </div>

                    <div className="bg-[#0B1017] rounded-xl p-4">
                      <p className="text-gray-500 text-xs mb-2">
                        MODE DE PAIEMENT
                      </p>
                      <p className="font-semibold">
                        {paiement.modePaiement || "Non renseigné"}
                      </p>
                    </div>

                  </div>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        DATE DU PAIEMENT
                      </p>
                      <p className="text-gray-300">
                        {formatDate(paiement.datePaiement)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        RÉFÉRENCE CMI
                      </p>
                      <p className="text-gray-300">
                        {paiement.referenceCMI || "Aucune référence"}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        STATUT DE LA RÉSERVATION
                      </p>
                      <p className={reservationAnnulee ? "text-red-400 font-semibold" : "text-gray-300"}>
                        {reservation.statutReservation || "Inconnu"}
                      </p>
                    </div>

                  </div>

                  {reservationAnnulee && estEnAttente && (
                    <div className="mt-5 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4">
                      Cette réservation est annulée. Ce paiement ne peut donc pas être accepté. Vous pouvez refuser cette demande.
                    </div>
                  )}

                  {estEnAttente && (
                    <div className="border-t border-white/10 mt-5 pt-5 flex flex-wrap gap-3">

                      <button
                        onClick={() => traiterPaiement(paiement.id, "confirmer")}
                        disabled={traitement !== null || !peutAccepter}
                        className="px-5 py-3 rounded-xl bg-emerald-500 text-white font-bold hover:bg-emerald-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {traitement === paiement.id
                          ? "Traitement..."
                          : "Accepter le paiement"}
                      </button>

                      <button
                        onClick={() => traiterPaiement(paiement.id, "refuser")}
                        disabled={traitement !== null}
                        className="px-5 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-bold hover:bg-red-500/20 transition disabled:opacity-50"
                      >
                        {traitement === paiement.id
                          ? "Traitement..."
                          : "Refuser le paiement"}
                      </button>

                    </div>
                  )}

                </div>
              );
            })
          )}

        </div>
      </div>
    </div>
  );
}

export default GestionPaiements;
