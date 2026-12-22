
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
    case "acceptee":
      return "bg-emerald-400/10 text-emerald-400 border-emerald-400/30";
    case "refusee":
      return "bg-red-400/10 text-red-400 border-red-400/30";
    default:
      return "bg-white/10 text-gray-300 border-white/20";
  }
}

function AdminAnnulations() {
  const [annulations, setAnnulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [actionId, setActionId] = useState(null);
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");

  // Charger toutes les demandes d'annulation
  const chargerAnnulations = async () => {
    try {
      setErreur("");

      const { data } = await api.get("/admin/annulations");

      const liste = Array.isArray(data)
        ? data
        : data.annulations || data.data || [];

      setAnnulations(liste);
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Impossible de charger les demandes d'annulation."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerAnnulations();
  }, []);

  // Accepter une demande avec remboursement de 50 % ou 100 %
  const accepterAnnulation = async (id, taux) => {
    const confirmation = window.confirm(
      `Confirmer l'acceptation avec un remboursement de ${taux} % ?`
    );

    if (!confirmation) return;

    try {
      setActionId(id);
      setErreur("");

      await api.patch(`/admin/annulations/${id}/accepter`, {
        tauxRemboursement: taux,
      });

      await chargerAnnulations();

      alert(`Demande acceptée. Remboursement de ${taux} % enregistré.`);
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Erreur lors de l'acceptation de la demande."
      );
    } finally {
      setActionId(null);
    }
  };

  // Refuser une demande
  const refuserAnnulation = async (id) => {
    const confirmation = window.confirm(
      "Voulez-vous vraiment refuser cette demande d'annulation ?"
    );

    if (!confirmation) return;

    try {
      setActionId(id);
      setErreur("");

      await api.patch(`/admin/annulations/${id}/refuser`);

      await chargerAnnulations();

      alert("La demande d'annulation a été refusée.");
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Erreur lors du refus de la demande."
      );
    } finally {
      setActionId(null);
    }
  };

  const annulationsFiltrees = annulations.filter((annulation) => {
    const reservation = annulation.reservation || {};
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};

    const statut = String(annulation.statutAnnulation || "").toLowerCase();

    const correspondStatut =
      filtre === "Tous" ||
      statut === filtre.toLowerCase();

    const texteRecherche = [
      annulation.id,
      client.nom,
      client.prenom,
      voiture.marque,
      voiture.modele,
      voiture.nom,
      reservation.id,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const correspondRecherche = texteRecherche.includes(
      recherche.toLowerCase()
    );

    return correspondStatut && correspondRecherche;
  });

  const nombreEnAttente = annulations.filter(
    (a) =>
      String(a.statutAnnulation).toLowerCase() === "en_attente"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1017] text-gray-300 flex items-center justify-center">
        Chargement des demandes...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1017] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-7">

        {/* En-tête */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-cyan-400 text-sm font-semibold mb-2">
              ESPACE ADMINISTRATEUR
            </p>

            <h1 className="text-3xl font-bold">
              Gestion des <span className="text-cyan-400">annulations</span>
            </h1>

            <p className="text-gray-400 mt-2">
              Consultez et traitez les demandes d'annulation des clients.
            </p>
          </div>

          <button
            onClick={chargerAnnulations}
            className="px-5 py-3 rounded-xl bg-cyan-400 text-[#0B1017] font-bold hover:bg-cyan-300 transition"
          >
            Actualiser
          </button>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-[#101823] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Total des demandes
            </p>
            <p className="text-3xl font-bold mt-2">
              {annulations.length}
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
              Demandes acceptées
            </p>
            <p className="text-3xl font-bold text-emerald-400 mt-2">
              {
                annulations.filter(
                  (a) =>
                    String(a.statutAnnulation).toLowerCase() === "acceptee"
                ).length
              }
            </p>
          </div>

        </div>

        {/* Erreurs */}
        {erreur && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4">
            {erreur}
          </div>
        )}

        {/* Recherche et filtres */}
        <div className="bg-[#101823] border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row gap-4">

          <input
            type="text"
            placeholder="Rechercher un client, une voiture..."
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
            <option value="Acceptee">Acceptées</option>
            <option value="Refusee">Refusées</option>
          </select>

        </div>

        {/* Liste des demandes */}
        <div className="space-y-5">

          {annulationsFiltrees.length === 0 ? (
            <div className="bg-[#101823] border border-white/10 rounded-2xl p-10 text-center">
              <p className="text-gray-400">
                Aucune demande d'annulation trouvée.
              </p>
            </div>
          ) : (
            annulationsFiltrees.map((annulation) => {
              const reservation = annulation.reservation || {};
              const client = reservation.client || {};
              const voiture = reservation.voiture || {};
              const remboursement = annulation.remboursement;

              const statut = String(
                annulation.statutAnnulation || ""
              ).toLowerCase();

              const enAttente = statut === "en_attente";

              const nomClient = [
                client.prenom,
                client.nom,
              ].filter(Boolean).join(" ");

              const nomVoiture =
                voiture.nom ||
                [voiture.marque, voiture.modele]
                  .filter(Boolean)
                  .join(" ") ||
                "Voiture non renseignée";

              return (
                <div
                  key={annulation.id}
                  className="bg-[#101823] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl"
                >

                  {/* Informations principales */}
                  <div className="flex flex-wrap justify-between items-start gap-3 mb-5">

                    <div>
                      <p className="text-gray-500 text-xs">
                        DEMANDE D'ANNULATION
                      </p>

                      <h2 className="text-xl font-bold mt-1">
                        Demande #{annulation.id}
                      </h2>

                      <p className="text-gray-400 text-sm mt-1">
                        Réservation #{reservation.id || annulation.id_reservation}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-2 rounded-full border text-xs font-semibold ${getStatutStyle(
                        annulation.statutAnnulation
                      )}`}
                    >
                      {annulation.statutAnnulation || "Inconnu"}
                    </span>

                  </div>

                  {/* Détails */}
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
                        MONTANT DE LA RÉSERVATION
                      </p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(reservation.montantTotal)}
                      </p>
                    </div>

                  </div>

                  {/* Motif et remboursement */}
                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        MOTIF DE L'ANNULATION
                      </p>
                      <p className="text-gray-300">
                        {annulation.motif || "Aucun motif indiqué."}
                      </p>
                      <p className="text-gray-500 text-xs mt-2">
                        Demande du : {formatDate(annulation.dateAnnulation)}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-xs mb-2">
                        INFORMATIONS DU REMBOURSEMENT
                      </p>

                      {remboursement ? (
                        <div className="text-sm space-y-1">
                          <p className="text-emerald-400 font-semibold">
                            {formatMontant(remboursement.montant)}
                          </p>
                          <p className="text-gray-400">
                            Date : {formatDate(remboursement.dateRemboursement)}
                          </p>
                          <p className="text-gray-400">
                            Référence : {remboursement.referenceCMI || "Non disponible"}
                          </p>
                        </div>
                      ) : (
                        <p className="text-gray-400 text-sm">
                          Aucun remboursement enregistré.
                        </p>
                      )}
                    </div>

                  </div>

                  {/* Actions administrateur */}
                  {enAttente && (
                    <div className="border-t border-white/10 mt-5 pt-5">

                      <p className="text-sm text-gray-300 font-semibold mb-3">
                        Traiter cette demande :
                      </p>

                      <div className="flex flex-wrap gap-3">

                        <button
                          disabled={actionId === annulation.id}
                          onClick={() =>
                            accepterAnnulation(annulation.id, 50)
                          }
                          className="px-5 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold hover:bg-emerald-500/20 disabled:opacity-50"
                        >
                          Accepter - 50 %
                        </button>

                        <button
                          disabled={actionId === annulation.id}
                          onClick={() =>
                            accepterAnnulation(annulation.id, 100)
                          }
                          className="px-5 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-semibold hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                          Accepter - 100 %
                        </button>

                        <button
                          disabled={actionId === annulation.id}
                          onClick={() =>
                            refuserAnnulation(annulation.id)
                          }
                          className="px-5 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold hover:bg-red-500/20 disabled:opacity-50"
                        >
                          Refuser
                        </button>

                        {actionId === annulation.id && (
                          <span className="text-gray-400 text-sm self-center">
                            Traitement en cours...
                          </span>
                        )}

                      </div>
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

export default AdminAnnulations;
