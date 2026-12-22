
import { useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  Wallet,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  CarFront,
  CalendarDays,
  Banknote,
} from "lucide-react";

import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const TRADUCTIONS = {
  fr: {
    title: "Mes paiements",
    subtitle: "Consultez les paiements de vos réservations AuraCar.",
    total: "Montant total",
    paid: "Montant payé",
    pending: "En attente",
    remaining: "Reste à payer",
    details: "Détail des paiements",
    reservation: "Réservation",
    vehicle: "Voiture",
    dates: "Dates de location",
    totalAmount: "Montant total",
    deposit: "Acompte payé",
    balance: "Reste à payer",
    paymentList: "Historique des paiements",
    noPayments: "Aucun paiement enregistré pour le moment.",
    noReservations: "Vous n'avez aucune réservation.",
    retry: "Réessayer",
    loading: "Chargement des paiements...",
    error: "Impossible de charger les paiements.",
    accepted: "Accepté",
    waiting: "En attente",
    refused: "Refusé",
    unknown: "Non renseigné",
  },

  en: {
    title: "My payments",
    subtitle: "View the payments for your AuraCar bookings.",
    total: "Total amount",
    paid: "Amount paid",
    pending: "Pending",
    remaining: "Remaining balance",
    details: "Payment details",
    reservation: "Booking",
    vehicle: "Car",
    dates: "Rental dates",
    totalAmount: "Total amount",
    deposit: "Deposit paid",
    balance: "Remaining balance",
    paymentList: "Payment history",
    noPayments: "No payments recorded yet.",
    noReservations: "You have no bookings.",
    retry: "Retry",
    loading: "Loading payments...",
    error: "Unable to load payments.",
    accepted: "Accepted",
    waiting: "Pending",
    refused: "Rejected",
    unknown: "Not specified",
  },

  ar: {
    title: "مدفوعاتي",
    subtitle: "اطلع على مدفوعات حجوزاتك في AuraCar.",
    total: "المبلغ الإجمالي",
    paid: "المبلغ المدفوع",
    pending: "قيد الانتظار",
    remaining: "المبلغ المتبقي",
    details: "تفاصيل المدفوعات",
    reservation: "الحجز",
    vehicle: "السيارة",
    dates: "تواريخ الإيجار",
    totalAmount: "المبلغ الإجمالي",
    deposit: "التسبيق المدفوع",
    balance: "المبلغ المتبقي",
    paymentList: "سجل المدفوعات",
    noPayments: "لا توجد مدفوعات حاليا.",
    noReservations: "ليست لديك حجوزات.",
    retry: "إعادة المحاولة",
    loading: "جاري تحميل المدفوعات...",
    error: "تعذر تحميل المدفوعات.",
    accepted: "مقبول",
    waiting: "قيد الانتظار",
    refused: "مرفوض",
    unknown: "غير محدد",
  },
};

function formatMontant(value) {
  const montant = Number(value || 0);
  return `${montant.toFixed(2)} DH`;
}

function getStatut(paiement) {
  const statut = String(
    paiement.statutPaiement || paiement.statut || ""
  ).trim().toLowerCase();

  if (
    [
      "accepte",
      "accepté",
      "accepted",
      "confirme",
      "confirmé",
      "confirmed",
      "paye",
      "payé",
      "paid",
    ].includes(statut)
  ) {
    return "accepted";
  }

  if (
    ["refuse", "refusé", "rejected"].includes(statut)
  ) {
    return "refused";
  }

  return "waiting";
}

export default function Paiements() {
  const { lang } = useLang();
  const t = TRADUCTIONS[lang] || TRADUCTIONS.fr;

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const chargerPaiements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/client/reservations");

      const liste = Array.isArray(response.data.reservations)
        ? response.data.reservations
        : [];

      setReservations(liste);
    } catch (err) {
      console.error("Erreur chargement paiements :", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerPaiements();
  }, []);

  const statistiques = useMemo(() => {
    let total = 0;
    let paye = 0;
    let enAttente = 0;
    let restant = 0;

    reservations.forEach((reservation) => {
      const montantTotal = Number(
        reservation.montantTotal || 0
      );

      total += montantTotal;

      let montantPaye = 0;

      (reservation.paiements || []).forEach((paiement) => {
        const montant = Number(paiement.montant || 0);
        const statut = getStatut(paiement);

        if (statut === "accepted") {
          paye += montant;
          montantPaye += montant;
        } else if (statut === "waiting") {
          enAttente += montant;
        }
      });

      restant += Number(
        reservation.montantRestant ??
        Math.max(montantTotal - montantPaye, 0)
      );
    });

    return {
      total,
      paye,
      enAttente,
      restant,
    };
  }, [reservations]);

  const getNomVoiture = (reservation) => {
    const voiture = reservation.voiture;

    if (!voiture) return t.unknown;

    return voiture.marque && voiture.modele
      ? `${voiture.marque} ${voiture.modele}`
      : voiture.nom || voiture.modele || voiture.marque || t.unknown;
  };

  const getStatutTexte = (paiement) => {
    const statut = getStatut(paiement);

    if (statut === "accepted") return t.accepted;
    if (statut === "refused") return t.refused;

    return t.waiting;
  };

  const getStatutStyle = (paiement) => {
    const statut = getStatut(paiement);

    if (statut === "accepted") {
      return "bg-green-100 text-green-700";
    }

    if (statut === "refused") {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[#172b4d]">
        <RefreshCw className="animate-spin mr-3" size={22} />
        {t.loading}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-4 py-10 md:px-8">
      <div className="max-w-6xl mx-auto">

        {/* En-tête */}
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b08b50] mb-2">
            AURACAR
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-[#172b4d] mb-3">
            {t.title}
          </h1>

          <p className="text-gray-600">
            {t.subtitle}
          </p>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} />
              {error}
            </div>

            <button
              onClick={chargerPaiements}
              className="font-semibold underline"
            >
              {t.retry}
            </button>
          </div>
        )}

        {!error && (
          <>
            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

              {/* Montant total */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-500 text-sm">
                    {t.total}
                  </span>

                  <Wallet className="text-[#b08b50]" size={24} />
                </div>

                <p className="text-2xl font-bold text-[#172b4d]">
                  {formatMontant(statistiques.total)}
                </p>
              </div>

              {/* Montant payé */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-500 text-sm">
                    {t.paid}
                  </span>

                  <CheckCircle className="text-green-600" size={24} />
                </div>

                <p className="text-2xl font-bold text-green-700">
                  {formatMontant(statistiques.paye)}
                </p>
              </div>

              {/* Paiements en attente */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-500 text-sm">
                    {t.pending}
                  </span>

                  <Clock className="text-amber-500" size={24} />
                </div>

                <p className="text-2xl font-bold text-amber-600">
                  {formatMontant(statistiques.enAttente)}
                </p>
              </div>

              {/* Reste à payer */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-500 text-sm">
                    {t.remaining}
                  </span>

                  <Banknote className="text-[#172b4d]" size={24} />
                </div>

                <p className="text-2xl font-bold text-[#172b4d]">
                  {formatMontant(statistiques.restant)}
                </p>
              </div>

            </div>

            {/* Détail des paiements */}
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-[#172b4d]">
                {t.details}
              </h2>
            </div>

            {reservations.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
                <CreditCard
                  size={42}
                  className="mx-auto mb-4 text-gray-300"
                />

                <p className="text-gray-600">
                  {t.noReservations}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {reservations.map((reservation) => {
                  const paiements = reservation.paiements || [];

                  const montantTotal = Number(
                    reservation.montantTotal || 0
                  );

                  const montantPaye = paiements.reduce(
                    (total, paiement) => {
                      return getStatut(paiement) === "accepted"
                        ? total + Number(paiement.montant || 0)
                        : total;
                    },
                    0
                  );

                  const montantRestant = Number(
                    reservation.montantRestant ??
                    Math.max(montantTotal - montantPaye, 0)
                  );

                  return (
                    <section
                      key={reservation.id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                      {/* Informations de la réservation */}
                      <div className="p-5 md:p-6 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">
                            {t.reservation} #{reservation.id}
                          </p>

                          <h3 className="text-lg font-bold text-[#172b4d]">
                            {getNomVoiture(reservation)}
                          </h3>
                        </div>

                        <CarFront
                          className="text-[#b08b50]"
                          size={27}
                        />
                      </div>

                      <div className="p-5 md:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">

                          {/* Dates corrigées */}
                          <div>
                            <p className="text-sm text-gray-500 mb-1">
                              {t.dates}
                            </p>

                            <div className="flex items-center gap-2 text-[#172b4d] font-medium">
                              <CalendarDays size={17} />

                              <span>
                                {reservation.dateDebut || t.unknown}
                                {" — "}
                                {reservation.dateFin || t.unknown}
                              </span>
                            </div>
                          </div>

                          {/* Montant total */}
                          <div>
                            <p className="text-sm text-gray-500 mb-1">
                              {t.totalAmount}
                            </p>

                            <p className="font-bold text-[#172b4d]">
                              {formatMontant(montantTotal)}
                            </p>
                          </div>

                          {/* Reste à payer */}
                          <div>
                            <p className="text-sm text-gray-500 mb-1">
                              {t.balance}
                            </p>

                            <p className="font-bold text-[#172b4d]">
                              {formatMontant(montantRestant)}
                            </p>
                          </div>

                        </div>

                        {/* Historique des paiements */}
                        <div className="border-t border-gray-100 pt-5">
                          <h4 className="font-semibold text-[#172b4d] mb-4">
                            {t.paymentList}
                          </h4>

                          {paiements.length === 0 ? (
                            <p className="text-sm text-gray-500">
                              {t.noPayments}
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {paiements.map((paiement) => (
                                <div
                                  key={paiement.id}
                                  className="flex flex-wrap items-center justify-between gap-3 bg-[#f8f6f1] rounded-xl p-4"
                                >
                                  <div>
                                    <p className="font-semibold text-[#172b4d]">
                                      {formatMontant(paiement.montant)}
                                    </p>

                                    <p className="text-xs text-gray-500 mt-1">
                                      {paiement.modePaiement || ""}
                                    </p>

                                    {paiement.datePaiement && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        {paiement.datePaiement}
                                      </p>
                                    )}
                                  </div>

                                  <span
                                    className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatutStyle(paiement)}`}
                                  >
                                    {getStatutTexte(paiement)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Acompte payé */}
                        <div className="mt-5 flex justify-between items-center border-t border-gray-100 pt-4">
                          <span className="text-sm text-gray-500">
                            {t.deposit}
                          </span>

                          <span className="font-bold text-green-700">
                            {formatMontant(montantPaye)}
                          </span>
                        </div>

                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
