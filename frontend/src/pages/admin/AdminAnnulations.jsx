import { useEffect, useState } from "react";
import api from "../../services/api";

function formatDate(date) {
  if (!date) return "Non renseignée";
  return new Date(date).toLocaleDateString("fr-FR");
}

function formatDateHeure(date) {
  if (!date) return "Non renseignée";
  return new Date(date).toLocaleString("fr-FR");
}

function formatMontant(montant) {
  return `${Number(montant || 0).toLocaleString("fr-FR")} DH`;
}

function getStatutStyle(statut) {
  switch (String(statut || "").toLowerCase()) {
    case "en_attente":
      return "border-yellow-400/30 bg-yellow-400/10 text-yellow-400";
    case "acceptee":
      return "border-emerald-400/30 bg-emerald-400/10 text-emerald-400";
    case "refusee":
      return "border-red-400/30 bg-red-400/10 text-red-400";
    case "effectue":
      return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
    default:
      return "border-white/20 bg-white/10 text-gray-300";
  }
}

export default function AdminAnnulations({
  remboursementsSeulement = false,
}) {
  const [annulations, setAnnulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [actionId, setActionId] = useState(null);
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");

  async function chargerAnnulations() {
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
          "Impossible de charger les demandes d’annulation."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    chargerAnnulations();
  }, []);

  async function accepterAnnulation(id, taux) {
    if (
      !window.confirm(
        `Confirmer l’acceptation avec un remboursement de ${taux} % ?`
      )
    ) {
      return;
    }

    try {
      setActionId(id);
      setErreur("");
      setMessage("");

      const { data } = await api.patch(
        `/admin/annulations/${id}/accepter`,
        { tauxRemboursement: taux }
      );

      setMessage(
        data.message ||
          `Demande acceptée avec un remboursement de ${taux} %.`
      );

      await chargerAnnulations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Erreur lors de l’acceptation de la demande."
      );
    } finally {
      setActionId(null);
    }
  }

  async function refuserAnnulation(id) {
    if (
      !window.confirm(
        "Voulez-vous vraiment refuser cette demande d’annulation ?"
      )
    ) {
      return;
    }

    try {
      setActionId(id);
      setErreur("");
      setMessage("");

      const { data } = await api.patch(
        `/admin/annulations/${id}/refuser`
      );

      setMessage(
        data.message || "La demande d’annulation a été refusée."
      );

      await chargerAnnulations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Erreur lors du refus de la demande."
      );
    } finally {
      setActionId(null);
    }
  }

  async function traiterRemboursement(id, action) {
    let motif = "";

    if (action === "refuser") {
      motif =
        window.prompt("Motif du refus du remboursement ?") || "";

      if (!motif.trim()) {
        setErreur("Le motif du refus est obligatoire.");
        return;
      }
    }

    if (
      action === "confirmer" &&
      !window.confirm("Confirmer que le remboursement a été effectué ?")
    ) {
      return;
    }

    try {
      setActionId(id);
      setErreur("");
      setMessage("");

      const { data } = await api.patch(
        `/admin/remboursements/${id}/${action}`,
        action === "refuser" ? { motif: motif.trim() } : {}
      );

      setMessage(
        data.message || "Le remboursement a été traité."
      );

      await chargerAnnulations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Impossible de traiter le remboursement."
      );
    } finally {
      setActionId(null);
    }
  }

  const annulationsFiltrees = annulations.filter((annulation) => {
    if (remboursementsSeulement && !annulation.remboursement) {
      return false;
    }

    const reservation = annulation.reservation || {};
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};
    const statut = String(
      annulation.statutAnnulation || ""
    ).toLowerCase();

    const correspondStatut =
      filtre === "Tous" || statut === filtre.toLowerCase();

    const texteRecherche = [
      annulation.id,
      client.nom,
      client.prenom,
      client.email,
      voiture.marque,
      voiture.modele,
      voiture.nom,
      reservation.id,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      correspondStatut &&
      texteRecherche.includes(recherche.toLowerCase())
    );
  });

  const nombreEnAttente = annulations.filter(
    (annulation) =>
      String(annulation.statutAnnulation).toLowerCase() ===
      "en_attente"
  ).length;

  const nombreAcceptees = annulations.filter(
    (annulation) =>
      String(annulation.statutAnnulation).toLowerCase() ===
      "acceptee"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1017] text-gray-300">
        Chargement des demandes...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1017] p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-cyan-400">
              ESPACE ADMINISTRATEUR / CO-ADMINISTRATEUR
            </p>

            <h1 className="text-3xl font-bold">
              Gestion des{" "}
              <span className="text-cyan-400">
                {remboursementsSeulement
                  ? "remboursements"
                  : "annulations"}
              </span>
            </h1>

            <p className="mt-2 text-gray-400">
              Consultez et traitez les demandes d’annulation et leur suivi.
            </p>
          </div>

          <button
            type="button"
            onClick={chargerAnnulations}
            className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-[#0B1017] transition hover:bg-cyan-300"
          >
            Actualiser
          </button>
        </header>

        {erreur && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300"
          >
            {erreur}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300"
          >
            {message}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Total des demandes</p>
            <p className="mt-2 text-3xl font-bold">
              {annulations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-yellow-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">En attente</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {nombreEnAttente}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Demandes acceptées</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {nombreAcceptees}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#101823] p-5 md:flex-row">
          <input
            type="search"
            placeholder="Rechercher un client ou une voiture..."
            value={recherche}
            onChange={(event) => setRecherche(event.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 outline-none focus:border-cyan-400"
          />

          <select
            value={filtre}
            onChange={(event) => setFiltre(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 outline-none focus:border-cyan-400"
          >
            <option value="Tous">Tous les statuts</option>
            <option value="En_Attente">En attente</option>
            <option value="Acceptee">Acceptées</option>
            <option value="Refusee">Refusées</option>
          </select>
        </section>

        <section className="space-y-5">
          {annulationsFiltrees.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101823] p-10 text-center">
              <p className="text-gray-400">
                Aucune demande trouvée.
              </p>
            </div>
          ) : (
            annulationsFiltrees.map((annulation) => {
              const reservation = annulation.reservation || {};
              const client = reservation.client || {};
              const voiture = reservation.voiture || {};
              const remboursement = annulation.remboursement;
              const traitePar = annulation.traite_par || {};
              const statut = String(
                annulation.statutAnnulation || ""
              ).toLowerCase();
              const enAttente = statut === "en_attente";

              const nomClient = [client.prenom, client.nom]
                .filter(Boolean)
                .join(" ");

              const nomVoiture =
                voiture.nom ||
                [voiture.marque, voiture.modele]
                  .filter(Boolean)
                  .join(" ") ||
                "Voiture non renseignée";

              return (
                <article
                  key={annulation.id}
                  className="rounded-2xl border border-white/10 bg-[#101823] p-5 shadow-xl md:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">
                        DEMANDE D’ANNULATION
                      </p>
                      <h2 className="mt-1 text-xl font-bold">
                        Demande #{annulation.id}
                      </h2>
                      <p className="mt-1 text-sm text-gray-400">
                        Réservation #
                        {reservation.id || annulation.id_reservation}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-4 py-2 text-xs font-semibold ${getStatutStyle(
                        annulation.statutAnnulation
                      )}`}
                    >
                      {annulation.statutAnnulation || "Inconnu"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">CLIENT</p>
                      <p className="font-semibold">
                        {nomClient || "Client non renseigné"}
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        {client.email || ""}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">VOITURE</p>
                      <p className="font-semibold">{nomVoiture}</p>
                    </div>

                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">
                        PÉRIODE DE LOCATION
                      </p>
                      <p className="font-semibold">
                        {formatDate(reservation.dateDebut)}
                      </p>
                      <p className="text-sm text-gray-400">
                        au {formatDate(reservation.dateFin)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">
                        MONTANT DE LA RÉSERVATION
                      </p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(reservation.montantTotal)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        MOTIF DE L’ANNULATION
                      </p>
                      <p className="text-gray-300">
                        {annulation.motif || "Aucun motif indiqué."}
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        Demande du : {formatDate(annulation.dateAnnulation)}
                      </p>

                      {annulation.dateTraitement && (
                        <p className="mt-2 text-sm text-gray-400">
                          Traitée par {traitePar.prenom || ""}{" "}
                          {traitePar.nom || ""} (
                          {annulation.role_traite_par || "rôle inconnu"}) ·{" "}
                          {formatDateHeure(annulation.dateTraitement)}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        SUIVI DU REMBOURSEMENT
                      </p>

                      {remboursement ? (
                        <div className="space-y-2 text-sm">
                          <p className="font-semibold text-emerald-400">
                            {formatMontant(remboursement.montant)}
                          </p>

                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatutStyle(
                              remboursement.statutRemboursement
                            )}`}
                          >
                            {remboursement.statutRemboursement ||
                              "En_Attente"}
                          </span>

                          <p className="text-gray-400">
                            Date :{" "}
                            {formatDate(remboursement.dateRemboursement)}
                          </p>

                          <p className="text-gray-400">
                            Référence :{" "}
                            {remboursement.referenceCMI || "Non disponible"}
                          </p>

                          {remboursement.dateTraitement && (
                            <p className="text-gray-400">
                              Traité par :{" "}
                              {remboursement.traite_par?.prenom || ""}{" "}
                              {remboursement.traite_par?.nom || ""} (
                              {remboursement.role_traite_par ||
                                "rôle inconnu"}
                              ) ·{" "}
                              {formatDateHeure(
                                remboursement.dateTraitement
                              )}
                            </p>
                          )}

                          {remboursement.statutRemboursement ===
                            "En_Attente" && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={actionId === remboursement.id}
                                onClick={() =>
                                  traiterRemboursement(
                                    remboursement.id,
                                    "confirmer"
                                  )
                                }
                                className="rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 disabled:opacity-50"
                              >
                                Confirmer l’envoi
                              </button>

                              <button
                                type="button"
                                disabled={actionId === remboursement.id}
                                onClick={() =>
                                  traiterRemboursement(
                                    remboursement.id,
                                    "refuser"
                                  )
                                }
                                className="rounded-lg bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300 disabled:opacity-50"
                              >
                                Refuser le remboursement
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">
                          Aucun remboursement enregistré.
                        </p>
                      )}
                    </div>
                  </div>

                  {enAttente && (
                    <div className="mt-5 border-t border-white/10 pt-5">
                      <p className="mb-3 text-sm font-semibold text-gray-300">
                        Traiter cette demande :
                      </p>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={actionId === annulation.id}
                          onClick={() =>
                            accepterAnnulation(annulation.id, 50)
                          }
                          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 font-semibold text-emerald-400 transition hover:bg-emerald-500/20 disabled:opacity-50"
                        >
                          Accepter — remboursement 50 %
                        </button>

                        <button
                          type="button"
                          disabled={actionId === annulation.id}
                          onClick={() =>
                            accepterAnnulation(annulation.id, 100)
                          }
                          className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-3 font-semibold text-cyan-400 transition hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                          Accepter — remboursement 100 %
                        </button>

                        <button
                          type="button"
                          disabled={actionId === annulation.id}
                          onClick={() => refuserAnnulation(annulation.id)}
                          className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          Refuser la demande
                        </button>
                      </div>

                      {actionId === annulation.id && (
                        <p className="mt-3 text-sm text-gray-400">
                          Traitement en cours...
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}