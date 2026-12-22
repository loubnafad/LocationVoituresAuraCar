
import { useCallback, useEffect, useState } from "react";
import {
  CarFront,
  CalendarDays,
  MapPin,
  Wallet,
  RefreshCw,
  XCircle,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const textes = {
  fr: {
    title: "Mes réservations",
    subtitle: "Retrouvez toutes vos réservations AuraCar.",
    loading: "Chargement des réservations...",
    error: "Impossible de charger les réservations.",
    retry: "Réessayer",
    empty: "Vous n'avez pas encore de réservation.",
    explore: "Découvrir nos voitures",
    code: "Code de réservation",
    car: "Voiture",
    dates: "Dates de location",
    delivery: "Livraison",
    payment: "Paiement",
    total: "Montant total",
    deposit: "Acompte payé",
    remaining: "Reste à payer",
    cancel: "Demander une annulation",
    cancelTitle: "Demande d'annulation",
    reason: "Motif de l'annulation",
    placeholder: "Expliquez la raison de votre demande...",
    send: "Envoyer la demande",
    sending: "Envoi en cours...",
    close: "Fermer",
    noReason: "Aucun motif précisé",
    success: "Votre demande d'annulation a été envoyée.",
    cancelError: "Impossible d'envoyer la demande d'annulation.",
    pending: "En attente",
    confirmed: "Confirmée",
    cancelled: "Annulée",
    refused: "Refusée",
    currency: "DH"
  },
  en: {
    title: "My bookings",
    subtitle: "Find all your AuraCar bookings here.",
    loading: "Loading bookings...",
    error: "Unable to load bookings.",
    retry: "Try again",
    empty: "You don't have any bookings yet.",
    explore: "Explore our cars",
    code: "Booking code",
    car: "Car",
    dates: "Rental dates",
    delivery: "Delivery",
    payment: "Payment",
    total: "Total amount",
    deposit: "Deposit paid",
    remaining: "Remaining amount",
    cancel: "Request cancellation",
    cancelTitle: "Cancellation request",
    reason: "Reason for cancellation",
    placeholder: "Explain the reason for your request...",
    send: "Send request",
    sending: "Sending...",
    close: "Close",
    noReason: "No reason specified",
    success: "Your cancellation request has been sent.",
    cancelError: "Unable to send cancellation request.",
    pending: "Pending",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    refused: "Refused",
    currency: "DH"
  },
  ar: {
    title: "حجوزاتي",
    subtitle: "جميع حجوزاتك على AuraCar.",
    loading: "جاري تحميل الحجوزات...",
    error: "تعذر تحميل الحجوزات.",
    retry: "إعادة المحاولة",
    empty: "ليس لديك أي حجز حاليا.",
    explore: "اكتشف سياراتنا",
    code: "رمز الحجز",
    car: "السيارة",
    dates: "تواريخ الكراء",
    delivery: "التوصيل",
    payment: "الدفع",
    total: "المبلغ الإجمالي",
    deposit: "التسبيق المدفوع",
    remaining: "المبلغ المتبقي",
    cancel: "طلب الإلغاء",
    cancelTitle: "طلب إلغاء الحجز",
    reason: "سبب الإلغاء",
    placeholder: "اشرح سبب طلبك...",
    send: "إرسال الطلب",
    sending: "جاري الإرسال...",
    close: "إغلاق",
    noReason: "لم يتم تحديد السبب",
    success: "تم إرسال طلب الإلغاء.",
    cancelError: "تعذر إرسال طلب الإلغاء.",
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    cancelled: "ملغى",
    refused: "مرفوض",
    currency: "درهم"
  }
};

export default function Reservations() {
  const { lang } = useLang();
  const t = textes[lang] || textes.fr;
  const direction = lang === "ar" ? "rtl" : "ltr";

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reservationActive, setReservationActive] = useState(null);
  const [motif, setMotif] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const chargerReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/client/reservations");
      const liste = response.data.reservations || [];

      setReservations(
        [...liste].sort((a, b) => Number(b.id) - Number(a.id))
      );
    } catch (err) {
      console.error("Erreur chargement réservations :", err);
      setError(err.response?.data?.message || t.error);
    } finally {
      setLoading(false);
    }
  }, [t.error]);

  useEffect(() => {
    chargerReservations();
  }, [chargerReservations]);

  const statutInfo = (statut) => {
    const valeurs = {
      En_Attente: {
        label: t.pending,
        style: "bg-amber-50 text-amber-700"
      },
      Confirmee: {
        label: t.confirmed,
        style: "bg-green-50 text-green-700"
      },
      Annulee: {
        label: t.cancelled,
        style: "bg-red-50 text-red-700"
      },
      Refusee: {
        label: t.refused,
        style: "bg-gray-100 text-gray-600"
      }
    };

    return valeurs[statut] || {
      label: statut || "-",
      style: "bg-gray-100 text-gray-600"
    };
  };

  const formatMontant = (montant) =>
    `${Number(montant || 0).toFixed(2)} ${t.currency}`;

  const envoyerAnnulation = async (reservation) => {
    if (envoiEnCours) return;

    try {
      setEnvoiEnCours(true);
      setMessage("");

      await api.post("/annulations", {
        id_reservation: reservation.id,
        motif: motif.trim() || t.noReason
      });

      setMessage(t.success);
      setReservationActive(null);
      setMotif("");

      await chargerReservations();
    } catch (err) {
      console.error("Erreur demande annulation :", err);
      setMessage(err.response?.data?.message || t.cancelError);
    } finally {
      setEnvoiEnCours(false);
    }
  };

  return (
    <main
      dir={direction}
      className="min-h-screen bg-[#f7f5f0] px-4 py-10 md:px-8"
    >
      <div className="mx-auto max-w-7xl">

        <section className="mb-8 rounded-2xl bg-[#172b4d] p-7 text-white shadow-lg md:p-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#d2b47c]">
            AURACAR
          </p>
          <h1 className="text-3xl font-bold">{t.title}</h1>
          <p className="mt-3 text-sm text-gray-300">{t.subtitle}</p>
        </section>

        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={20} />
            {message}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6">
            <h2 className="text-xl font-bold text-[#172b4d]">
              {t.title} ({reservations.length})
            </h2>

            <button
              onClick={chargerReservations}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#172b4d] hover:bg-[#faf8f3] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              {t.retry}
            </button>
          </div>

          <div className="p-5 md:p-8">
            {loading ? (
              <div className="py-14 text-center text-gray-500">
                <RefreshCw size={32} className="mx-auto mb-4 animate-spin text-[#b08b50]" />
                {t.loading}
              </div>
            ) : error ? (
              <div className="py-12 text-center text-red-600">
                <AlertCircle size={30} className="mx-auto mb-3" />
                <p className="mb-4">{error}</p>
                <button
                  onClick={chargerReservations}
                  className="rounded-lg bg-red-600 px-5 py-2 text-white"
                >
                  {t.retry}
                </button>
              </div>
            ) : reservations.length === 0 ? (
              <div className="py-14 text-center">
                <CarFront size={45} className="mx-auto mb-4 text-[#b08b50]" />
                <p className="mb-5 font-semibold text-[#172b4d]">{t.empty}</p>
                <a
                  href="/catalogue"
                  className="inline-flex rounded-xl bg-[#172b4d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#263f68]"
                >
                  {t.explore}
                </a>
              </div>
            ) : (
              <div className="space-y-6">
                {reservations.map((reservation) => {
                  const statut = statutInfo(reservation.statutReservation);
                  const voiture = reservation.voiture;
                  const paiements = reservation.paiements || [];

                  const acomptePaye = paiements
                    .filter((p) => p.statutPaiement === "Accepte")
                    .reduce(
                      (total, p) => total + Number(p.montant || 0),
                      0
                    );

                  const montantTotal = Number(reservation.montantTotal || 0);

                  const peutAnnuler = ![
                    "Annulee",
                    "Refusee"
                  ].includes(reservation.statutReservation);

                  return (
                    <article
                      key={reservation.id}
                      className="overflow-hidden rounded-2xl border border-gray-200 hover:border-[#d6c29d] hover:shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#f8f6f1] p-5">
                        <div>
                          <p className="mb-1 text-xs text-gray-500">{t.code}</p>
                          <p className="font-bold text-[#172b4d]">
                            {reservation.codeSerie || `#${reservation.id}`}
                          </p>
                        </div>

                        <span className={`rounded-full px-4 py-2 text-xs font-bold ${statut.style}`}>
                          {statut.label}
                        </span>
                      </div>

                      <div className="grid gap-7 p-5 md:grid-cols-2 md:p-6">
                        <div>
                          <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-[#f5efe3] p-3">
                              <CarFront size={25} className="text-[#b08b50]" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">{t.car}</p>
                              <h3 className="font-bold text-[#172b4d]">
                                {voiture
                                  ? `${voiture.marque || ""} ${voiture.modele || ""}`
                                  : `${t.car} #${reservation.id_voiture}`}
                              </h3>
                            </div>
                          </div>

                          <div className="space-y-4 text-sm text-gray-600">
                            <div className="flex items-start gap-3">
                              <CalendarDays size={18} className="mt-0.5 shrink-0 text-[#b08b50]" />
                              <div>
                                <p className="font-semibold text-gray-700">{t.dates}</p>
                                <p>{reservation.dateDebut} — {reservation.dateFin}</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <MapPin size={18} className="mt-0.5 shrink-0 text-[#b08b50]" />
                              <div>
                                <p className="font-semibold text-gray-700">{t.delivery}</p>
                                <p>
                                  {reservation.villeLivraison || "-"},{" "}
                                  {reservation.adresseLivraison || "-"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#f8f6f1] p-5">
                          <div className="mb-4 flex items-center gap-2">
                            <Wallet size={19} className="text-[#b08b50]" />
                            <h3 className="font-bold text-[#172b4d]">{t.payment}</h3>
                          </div>

                          <div className="space-y-4 text-sm">
                            <div className="flex justify-between gap-3">
                              <span className="text-gray-500">{t.total}</span>
                              <strong className="text-[#172b4d]">
                                {formatMontant(montantTotal)}
                              </strong>
                            </div>

                            <div className="flex justify-between gap-3">
                              <span className="text-gray-500">{t.deposit}</span>
                              <strong className="text-green-700">
                                {formatMontant(acomptePaye)}
                              </strong>
                            </div>

                            <div className="flex justify-between gap-3 border-t border-gray-200 pt-4">
                              <span className="font-semibold text-gray-600">{t.remaining}</span>
                              <strong className="text-[#172b4d]">
                                {formatMontant(Math.max(0, montantTotal - acomptePaye))}
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {peutAnnuler && (
                        <div className="border-t border-gray-100 p-5">
                          <button
                            onClick={() => {
                              setReservationActive(reservation);
                              setMotif("");
                              setMessage("");
                            }}
                            className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            <XCircle size={16} className="mr-2 inline" />
                            {t.cancel}
                          </button>
                        </div>
                      )}

                      {reservationActive?.id === reservation.id && (
                        <div className="border-t border-red-100 bg-red-50 p-5">
                          <h3 className="mb-3 font-bold text-[#172b4d]">
                            {t.cancelTitle}
                          </h3>

                          <label className="mb-2 block text-sm font-medium text-gray-600">
                            {t.reason}
                          </label>

                          <textarea
                            value={motif}
                            onChange={(e) => setMotif(e.target.value)}
                            placeholder={t.placeholder}
                            disabled={envoiEnCours}
                            rows={3}
                            className="mb-4 w-full rounded-xl border border-gray-200 bg-white p-4 text-sm outline-none focus:border-[#b08b50] disabled:opacity-60"
                          />

                          <div className="flex flex-wrap gap-3">
                            <button
                              onClick={() => envoyerAnnulation(reservation)}
                              disabled={envoiEnCours}
                              className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              {envoiEnCours ? t.sending : t.send}
                            </button>

                            <button
                              onClick={() => {
                                setReservationActive(null);
                                setMotif("");
                              }}
                              disabled={envoiEnCours}
                              className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                            >
                              {t.close}
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
