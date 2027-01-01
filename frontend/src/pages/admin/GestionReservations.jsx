import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
      return "bg-yellow-400/10 text-yellow-400 border-yellow-400/30";
    case "confirmee":
    case "confirmée":
      return "bg-emerald-400/10 text-emerald-400 border-emerald-400/30";
    case "refusee":
    case "refusée":
      return "bg-red-400/10 text-red-400 border-red-400/30";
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

function datePourInput(date) {
  return date ? String(date).slice(0, 10) : "";
}

export default function GestionReservations() {
  const { user } = useAuth();

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const [recherche, setRecherche] = useState("");
  const [editionId, setEditionId] = useState(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [suppressionId, setSuppressionId] = useState(null);
  const [formEdition, setFormEdition] = useState({
    id_voiture: "",
    dateDebut: "",
    dateFin: "",
    villeLivraison: "",
    adresseLivraison: "",
  });

  async function chargerReservations() {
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
  }

  useEffect(() => {
    chargerReservations();
  }, []);

  async function supprimerReservation(id) {
    if (!window.confirm(`Supprimer la réservation #${id} ?`)) return;

    try {
      setSuppressionId(id);
      setErreur("");
      setMessage("");

      await api.delete(`/admin/reservations/${id}`);

      setMessage(`La réservation #${id} a été supprimée.`);
      await chargerReservations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Impossible de supprimer la réservation."
      );
    } finally {
      setSuppressionId(null);
    }
  }

  function commencerModification(reservation) {
    setErreur("");
    setMessage("");
    setEditionId(reservation.id);

    setFormEdition({
      id_voiture: reservation.id_voiture || reservation.voiture?.id || "",
      dateDebut: datePourInput(reservation.dateDebut),
      dateFin: datePourInput(reservation.dateFin),
      villeLivraison: reservation.villeLivraison || "",
      adresseLivraison: reservation.adresseLivraison || "",
    });
  }

  function annulerModification() {
    setEditionId(null);
    setFormEdition({
      id_voiture: "",
      dateDebut: "",
      dateFin: "",
      villeLivraison: "",
      adresseLivraison: "",
    });
  }

  function changerFormulaire(event) {
    const { name, value } = event.target;

    setFormEdition((precedent) => ({
      ...precedent,
      [name]: value,
    }));
  }

  async function enregistrerModification(event, id) {
    event.preventDefault();
    setErreur("");
    setMessage("");

    if (
      !formEdition.dateDebut ||
      !formEdition.dateFin ||
      formEdition.dateFin <= formEdition.dateDebut
    ) {
      setErreur("La date de fin doit être après la date de début.");
      return;
    }

    try {
      setEnregistrement(true);

      await api.put(`/admin/reservations/${id}`, {
        id_voiture: Number(formEdition.id_voiture),
        dateDebut: formEdition.dateDebut,
        dateFin: formEdition.dateFin,
        villeLivraison: formEdition.villeLivraison.trim(),
        adresseLivraison: formEdition.adresseLivraison.trim(),
      });

      setMessage("La réservation a été modifiée.");
      annulerModification();
      await chargerReservations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Impossible de modifier la réservation."
      );
    } finally {
      setEnregistrement(false);
    }
  }

  async function traiterReservation(id, action) {
    const estConfirmation = action === "confirmer";
    const question = estConfirmation
      ? `Confirmer la réservation #${id} ?`
      : `Refuser la réservation #${id} ?`;

    if (!window.confirm(question)) return;

    setErreur("");
    setMessage("");

    try {
      await api.patch(`/admin/reservations/${id}/${action}`);

      setMessage(
        estConfirmation
          ? "La réservation a été confirmée."
          : "La réservation a été refusée."
      );

      await chargerReservations();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
          "Impossible de traiter cette réservation."
      );
    }
  }

  const reservationsFiltrees = reservations.filter((reservation) => {
    const client = reservation.client || {};
    const voiture = reservation.voiture || {};
    const statut = String(reservation.statutReservation || "").toLowerCase();

    const correspondStatut =
      filtre === "Tous" || statut === filtre.toLowerCase();

    const texteRecherche = [
      reservation.id,
      reservation.codeSerie,
      client.nom,
      client.prenom,
      client.email,
      voiture.marque,
      voiture.modele,
      voiture.nom,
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
    (reservation) =>
      String(reservation.statutReservation).toLowerCase() === "en_attente"
  ).length;

  const nombreConfirmees = reservations.filter((reservation) => {
    const statut = String(reservation.statutReservation).toLowerCase();
    return statut === "confirmee" || statut === "confirmée";
  }).length;

  const nombreRefusees = reservations.filter((reservation) => {
    const statut = String(reservation.statutReservation).toLowerCase();
    return statut === "refusee" || statut === "refusée";
  }).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1017] text-gray-300">
        Chargement des réservations...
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
              Gestion des <span className="text-cyan-400">réservations</span>
            </h1>

            <p className="mt-2 text-gray-400">
              Consultez et traitez les réservations des clients et visiteurs.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user?.role === "admin" && (
              <Link
                to="/admin/reservations/nouvelle"
                className="rounded-xl border border-cyan-400/50 px-5 py-3 font-bold text-cyan-400 transition hover:bg-cyan-400/10"
              >
                Ajouter une réservation
              </Link>
            )}

            <button
              type="button"
              onClick={chargerReservations}
              className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-[#0B1017] transition hover:bg-cyan-300"
            >
              Actualiser
            </button>
          </div>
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
            <p className="text-sm text-gray-400">Total des réservations</p>
            <p className="mt-2 text-3xl font-bold">{reservations.length}</p>
          </div>

          <div className="rounded-2xl border border-yellow-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">En attente</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">
              {nombreEnAttente}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Confirmées</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400">
              {nombreConfirmees}
            </p>
          </div>

          <div className="rounded-2xl border border-red-400/20 bg-[#101823] p-5">
            <p className="text-sm text-gray-400">Refusées</p>
            <p className="mt-2 text-3xl font-bold text-red-400">
              {nombreRefusees}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#101823] p-5 md:flex-row">
          <input
            type="search"
            placeholder="Rechercher un client, une voiture, un code..."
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
            <option value="Confirmee">Confirmées</option>
            <option value="Refusee">Refusées</option>
            <option value="Annulee">Annulées</option>
          </select>
        </section>

        <section className="space-y-5">
          {reservationsFiltrees.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101823] p-10 text-center">
              <p className="text-gray-400">Aucune réservation trouvée.</p>
            </div>
          ) : (
            reservationsFiltrees.map((reservation) => {
              const client = reservation.client || {};
              const voiture = reservation.voiture || {};
              const traitePar = reservation.traite_par || {};

              const nomClient = [client.prenom, client.nom]
                .filter(Boolean)
                .join(" ");

              const nomVoiture =
                voiture.nom ||
                [voiture.marque, voiture.modele].filter(Boolean).join(" ") ||
                "Voiture non renseignée";

              const enAttente =
                String(reservation.statutReservation).toLowerCase() ===
                "en_attente";

              return (
                <article
                  key={reservation.id}
                  className="rounded-2xl border border-white/10 bg-[#101823] p-5 shadow-xl md:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">RÉSERVATION</p>
                      <h2 className="mt-1 text-xl font-bold">
                        Réservation #{reservation.id}
                      </h2>
                      <p className="mt-1 text-sm text-gray-400">
                        Code : {reservation.codeSerie || "Non disponible"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-4 py-2 text-xs font-semibold ${getStatutStyle(
                        reservation.statutReservation
                      )}`}
                    >
                      {reservation.statutReservation || "Inconnu"}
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
                      <p className="mb-2 text-xs text-gray-500">MONTANT TOTAL</p>
                      <p className="font-semibold text-cyan-400">
                        {formatMontant(reservation.montantTotal)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <p className="mb-2 text-xs text-gray-500">ACOMPTE</p>
                      <p className="text-gray-300">
                        {formatMontant(reservation.montantAcompte)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">
                        RESTANT À PAYER
                      </p>
                      <p className="text-gray-300">
                        {formatMontant(reservation.montantRestant)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-gray-500">LIVRAISON</p>
                      <p className="text-gray-300">
                        {[reservation.villeLivraison, reservation.adresseLivraison]
                          .filter(Boolean)
                          .join(" — ") || "Non renseignée"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-white/10 bg-[#0B1017] p-4">
                    <p className="text-xs text-gray-500">SUIVI</p>
                    <p className="mt-2 text-sm text-gray-300">
                      Créée : {formatDateHeure(reservation.dateCreation)}
                    </p>

                    {traitePar.id && (
                      <p className="mt-1 text-sm text-gray-300">
                        Traitée par {traitePar.prenom} {traitePar.nom} (
                        {traitePar.role}) le{" "}
                        {formatDateHeure(reservation.dateTraitement)}
                      </p>
                    )}
                  </div>

                  {user?.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => supprimerReservation(reservation.id)}
                      disabled={suppressionId === reservation.id}
                      className="mt-4 rounded-xl border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {suppressionId === reservation.id
                        ? "Suppression..."
                        : "Supprimer"}
                    </button>
                  )}

                  {editionId === reservation.id && (
                    <form
                      onSubmit={(event) =>
                        enregistrerModification(event, reservation.id)
                      }
                      className="mt-5 grid gap-4 rounded-xl border border-cyan-400/30 bg-cyan-400/5 p-4 sm:grid-cols-2"
                    >
                      <label className="grid gap-2 text-sm">
                        ID de la voiture
                        <input
                          type="number"
                          min="1"
                          name="id_voiture"
                          value={formEdition.id_voiture}
                          onChange={changerFormulaire}
                          required
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        />
                      </label>

                      <label className="grid gap-2 text-sm">
                        Date de début
                        <input
                          type="date"
                          name="dateDebut"
                          value={formEdition.dateDebut}
                          onChange={changerFormulaire}
                          required
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        />
                      </label>

                      <label className="grid gap-2 text-sm">
                        Date de fin
                        <input
                          type="date"
                          name="dateFin"
                          value={formEdition.dateFin}
                          onChange={changerFormulaire}
                          required
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        />
                      </label>

                      <label className="grid gap-2 text-sm">
                        Ville de livraison
                        <input
                          name="villeLivraison"
                          value={formEdition.villeLivraison}
                          onChange={changerFormulaire}
                          required
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        />
                      </label>

                      <label className="grid gap-2 text-sm sm:col-span-2">
                        Adresse de livraison
                        <input
                          name="adresseLivraison"
                          value={formEdition.adresseLivraison}
                          onChange={changerFormulaire}
                          required
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        />
                      </label>

                      <div className="flex flex-wrap gap-3 sm:col-span-2">
                        <button
                          type="submit"
                          disabled={enregistrement}
                          className="rounded-xl bg-cyan-400 px-4 py-2 font-bold text-[#0B1017] disabled:opacity-60"
                        >
                          {enregistrement ? "Enregistrement..." : "Enregistrer"}
                        </button>

                        <button
                          type="button"
                          onClick={annulerModification}
                          className="rounded-xl border border-white/20 px-4 py-2 text-gray-200"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                    {enAttente && (
                      <>
                        <button
                          type="button"
                          onClick={() => commencerModification(reservation)}
                          className="rounded-xl border border-cyan-400/40 px-4 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/10"
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            traiterReservation(reservation.id, "confirmer")
                          }
                          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-[#0B1017] transition hover:bg-emerald-400"
                        >
                          Confirmer
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            traiterReservation(reservation.id, "refuser")
                          }
                          className="rounded-xl border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
                        >
                          Refuser
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}