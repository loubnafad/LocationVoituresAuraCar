import { useEffect, useState } from "react";
import api from "../../services/api";

function formatDate(date) {
  if (!date) return "Non renseignée";
  return new Date(date).toLocaleDateString("fr-FR");
}

function formatDateHeure(date) {
  return date
    ? new Date(date).toLocaleString("fr-FR")
    : "Non renseignée";
}

function formatMontant(montant) {
  return `${Number(montant || 0).toLocaleString("fr-FR")} DH`;
}

function getStatutStyle(statut) {
  switch (String(statut || "").toLowerCase()) {
    case "en_attente":
      return "border-yellow-400/30 bg-yellow-400/10 text-yellow-400";
    case "accepte":
    case "accepté":
      return "border-emerald-400/30 bg-emerald-400/10 text-emerald-400";
    case "refuse":
    case "refusé":
      return "border-red-400/30 bg-red-400/10 text-red-400";
    case "rembourse":
    case "remboursé":
      return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
    default:
      return "border-white/20 bg-white/10 text-gray-300";
  }
}

export default function GestionPaiements() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [traitement, setTraitement] = useState(null);

  async function chargerPaiements() {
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
  }

  useEffect(() => {
    chargerPaiements();
  }, []);

  async function traiterPaiement(id, action) {
    let motif = "";

    if (action === "refuser") {
      motif = window.prompt("Motif du refus du paiement ?") || "";

      if (!motif.trim()) {
        setErreur("Le motif du refus est obligatoire.");
        return;
      }
    }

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
        `/admin/paiements/${id}/${action}`,
        action === "refuser" ? { motif: motif.trim() } : {}
      );

      setMessage(data.message || "Le paiement a été traité.");
      await chargerPaiements();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Impossible de traiter ce paiement."
      );
    } finally {
      setTraitement(null);
    }
  }

  const paiementsFiltres = paiements.filter((paiement) => {
    const reservation = paiement.reservation || {};
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};

    const statut = String(paiement.statutPaiement || "").toLowerCase();

    const correspondStatut =
      filtre === "Tous" || statut === filtre.toLowerCase();

    const nomClient = [client.prenom, client.nom]
      .filter(Boolean)
      .join(" ");

    const nomVoiture = [
      voiture.marque,
      voiture.modele,
      voiture.nom,
    ]
      .filter(Boolean)
      .join(" ");

    const texteRecherche = [
      paiement.id,
      paiement.id_reservation,
      paiement.modePaiement,
      paiement.referenceCMI,
      nomClient,
      client.email,
      nomVoiture,
      reservation.codeSerie,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      correspondStatut &&
      texteRecherche.includes(recherche.toLowerCase())
    );
  });

  const nombreEnAttente = paiements.filter(
    (paiement) =>
      String(paiement.statutPaiement).toLowerCase() === "en_attente"
  ).length;

  const nombreAcceptes = paiements.filter(
    (paiement) =>
      ["accepte", "accepté"].includes(
        String(paiement.statutPaiement).toLowerCase()
      )
  ).length;

  const nombreRefuses = paiements.filter(
    (paiement) =>
      ["refuse", "refusé"].includes(
        String(paiement.statutPaiement).toLowerCase()
      )
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1017] text-gray-300">
        Chargement des paiements...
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
              Gestion des <span className="text-cyan-400">paiements</span>
            </h1>

            <p className="mt-2 text-gray-400">
              Consultez et traitez les demandes de paiement.
            </p>
          </div>

          <button
            type="button"
            onClick={chargerPaiements}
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

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Total des paiements</p>
            <p className="mt-2 text-3xl font-bold">{paiements.length}</p>
          </div>

          <div className="rounded-2xl border border-yellow-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">En attente</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {nombreEnAttente}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Acceptés</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {nombreAcceptes}
            </p>
          </div>

          <div className="rounded-2xl border border-red-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Refusés</p>
            <p className="mt-2 text-3xl font-bold text-red-400">
              {nombreRefuses}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#101823] p-5 md:flex-row">
          <input
            type="search"
            placeholder="Rechercher un client, une voiture, une réservation..."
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
            <option value="Accepte">Acceptés</option>
            <option value="Refuse">Refusés</option>
            <option value="Rembourse">Remboursés</option>
          </select>
        </section>

        <section className="space-y-5">
          {paiementsFiltres.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101823] p-10 text-center">
              <p className="text-gray-400">Aucun paiement trouvé.</p>
            </div>
          ) : (
            paiementsFiltres.map((paiement) => {
              const reservation = paiement.reservation || {};
              const client = reservation.client || {};
              const voiture = reservation.voiture || {};
              const traitePar = paiement.traite_par || {};

              const nomClient = [client.prenom, client.nom]
                .filter(Boolean)
                .join(" ");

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
              const reservationAnnulee = [
                "annulee",
                "annulée",
              ].includes(statutReservation);

              const peutAccepter = estEnAttente && !reservationAnnulee;

              return (
                <article
                  key={paiement.id}
                  className="rounded-2xl border border-white/10 bg-[#101823] p-5 shadow-xl md:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">PAIEMENT</p>
                      <h2 className="mt-1 text-xl font-bold">
                        Paiement #{paiement.id}
                      </h2>
                      <p className="mt-1 text-sm text-gray-400">
                        Réservation #{paiement.id_reservation}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-4 py-2 text-xs font-semibold ${getStatutStyle(
                        paiement.statutPaiement
                      )}`}
                    >
                      {paiement.statutPaiement || "Inconnu"}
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
                      <p className="mt-1 text-sm text-gray-400">
                        Code : {reservation.codeSerie || "Non disponible"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">
                        MONTANT DU PAIEMENT
                      </p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(paiement.montant)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#0B1017] p-4">
                      <p className="mb-2 text-xs text-gray-500">
                        MODE DE PAIEMENT
                      </p>
                      <p className="font-semibold">
                        {paiement.modePaiement || "Non renseigné"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        DATE DU PAIEMENT
                      </p>
                      <p className="text-gray-300">
                        {formatDate(paiement.datePaiement)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        RÉFÉRENCE CMI
                      </p>
                      <p className="text-gray-300">
                        {paiement.referenceCMI || "Aucune référence"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        STATUT DE LA RÉSERVATION
                      </p>
                      <p
                        className={
                          reservationAnnulee
                            ? "font-semibold text-red-400"
                            : "text-gray-300"
                        }
                      >
                        {reservation.statutReservation || "Inconnu"}
                      </p>
                    </div>
                  </div>

                  {paiement.motifRefus && (
                    <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                      <p className="mb-1 text-xs text-gray-500">
                        MOTIF DU REFUS
                      </p>
                      <p className="text-red-300">{paiement.motifRefus}</p>
                    </div>
                  )}

                  {paiement.dateTraitement && (
                    <div className="mt-5 rounded-xl border border-white/10 bg-[#0B1017] p-4">
                      <p className="text-xs text-gray-500">SUIVI DU TRAITEMENT</p>
                      <p className="mt-2 text-sm text-gray-300">
                        Traité par {traitePar.prenom || ""}{" "}
                        {traitePar.nom || ""} ({paiement.role_traite_par || "rôle inconnu"})
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        {formatDateHeure(paiement.dateTraitement)}
                      </p>
                    </div>
                  )}

                  {reservationAnnulee && estEnAttente && (
                    <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
                      Cette réservation est annulée. Ce paiement ne peut pas
                      être accepté; tu peux refuser la demande.
                    </div>
                  )}

                  {estEnAttente && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                      <button
                        type="button"
                        onClick={() =>
                          traiterPaiement(paiement.id, "confirmer")
                        }
                        disabled={traitement !== null || !peutAccepter}
                        className="rounded-xl bg-emerald-500 px-5 py-3 font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {traitement === paiement.id
                          ? "Traitement..."
                          : "Accepter le paiement"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          traiterPaiement(paiement.id, "refuser")
                        }
                        disabled={traitement !== null}
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        {traitement === paiement.id
                          ? "Traitement..."
                          : "Refuser le paiement"}
                      </button>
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