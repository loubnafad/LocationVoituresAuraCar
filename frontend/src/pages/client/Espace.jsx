
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  ClipboardList,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowRight,
  UserRound,
  CalendarDays
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";

const textes = {
  fr: {
    title: "Mon espace client",
    subtitle: "Bienvenue dans votre espace personnel AuraCar.",
    hello: "Bonjour",
    client: "Client",
    total: "Total des réservations",
    confirmed: "Confirmées",
    pending: "En attente",
    recent: "Réservations récentes",
    all: "Voir toutes mes réservations",
    empty: "Vous n'avez pas encore de réservation.",
    explore: "Découvrir nos voitures",
    loading: "Chargement...",
    error: "Impossible de charger les réservations.",
    retry: "Réessayer",
    car: "Voiture",
    dates: "Dates",
    currency: "DH",
    pendingStatus: "En attente",
    confirmedStatus: "Confirmée",
    cancelledStatus: "Annulée",
    refusedStatus: "Refusée"
  },
  en: {
    title: "My customer account",
    subtitle: "Welcome to your personal AuraCar space.",
    hello: "Hello",
    client: "Customer",
    total: "Total bookings",
    confirmed: "Confirmed",
    pending: "Pending",
    recent: "Recent bookings",
    all: "View all my bookings",
    empty: "You don't have any bookings yet.",
    explore: "Explore our cars",
    loading: "Loading...",
    error: "Unable to load bookings.",
    retry: "Try again",
    car: "Car",
    dates: "Dates",
    currency: "DH",
    pendingStatus: "Pending",
    confirmedStatus: "Confirmed",
    cancelledStatus: "Cancelled",
    refusedStatus: "Refused"
  },
  ar: {
    title: "فضائي الشخصي",
    subtitle: "مرحبا بك في فضائك الشخصي AuraCar.",
    hello: "مرحبا",
    client: "زبون",
    total: "مجموع الحجوزات",
    confirmed: "الحجوزات المؤكدة",
    pending: "قيد الانتظار",
    recent: "الحجوزات الأخيرة",
    all: "عرض جميع حجوزاتي",
    empty: "ليس لديك أي حجز حاليا.",
    explore: "اكتشف سياراتنا",
    loading: "جاري التحميل...",
    error: "تعذر تحميل الحجوزات.",
    retry: "إعادة المحاولة",
    car: "السيارة",
    dates: "التواريخ",
    currency: "درهم",
    pendingStatus: "قيد الانتظار",
    confirmedStatus: "مؤكد",
    cancelledStatus: "ملغى",
    refusedStatus: "مرفوض"
  }
};

export default function Espace() {
  const { user } = useAuth();
  const { lang } = useLang();

  const t = textes[lang] || textes.fr;
  const direction = lang === "ar" ? "rtl" : "ltr";

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const nombreConfirmees = reservations.filter(
    (r) => r.statutReservation === "Confirmee"
  ).length;

  const nombreEnAttente = reservations.filter(
    (r) => r.statutReservation === "En_Attente"
  ).length;

  const statutTexte = (statut) => {
    const statuts = {
      En_Attente: t.pendingStatus,
      Confirmee: t.confirmedStatus,
      Annulee: t.cancelledStatus,
      Refusee: t.refusedStatus
    };

    return statuts[statut] || statut || "-";
  };

  const statutStyle = (statut) => {
    if (statut === "Confirmee") return "bg-green-50 text-green-700";
    if (statut === "En_Attente") return "bg-amber-50 text-amber-700";
    if (statut === "Annulee") return "bg-red-50 text-red-700";
    return "bg-gray-100 text-gray-600";
  };

  const recentes = reservations.slice(0, 3);

  return (
    <main
      dir={direction}
      className="min-h-screen bg-[#f7f5f0] px-4 py-10 md:px-8"
    >
      <div className="mx-auto max-w-7xl">

        {/* En-tête */}
        <section className="mb-9 overflow-hidden rounded-2xl bg-[#172b4d] p-7 text-white shadow-lg md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#d2b47c]">
                AURACAR
              </p>

              <h1 className="text-3xl font-bold md:text-4xl">
                {t.title}
              </h1>

              <p className="mt-3 text-sm text-gray-300 md:text-base">
                {t.subtitle}
              </p>

              <p className="mt-5 text-lg font-semibold text-[#e5c994]">
                {t.hello}, {user?.prenom || t.client} !
              </p>
            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <UserRound size={42} className="text-[#e5c994]" />
            </div>
          </div>
        </section>

        {/* Statistiques */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">{t.total}</p>
              <div className="rounded-xl bg-[#f5efe3] p-3">
                <ClipboardList className="text-[#b08b50]" size={23} />
              </div>
            </div>
            <p className="text-4xl font-bold text-[#172b4d]">
              {reservations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">{t.confirmed}</p>
              <div className="rounded-xl bg-green-50 p-3">
                <CheckCircle2 className="text-green-600" size={23} />
              </div>
            </div>
            <p className="text-4xl font-bold text-green-700">
              {nombreConfirmees}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">{t.pending}</p>
              <div className="rounded-xl bg-amber-50 p-3">
                <Clock className="text-amber-600" size={23} />
              </div>
            </div>
            <p className="text-4xl font-bold text-amber-600">
              {nombreEnAttente}
            </p>
          </div>
        </section>

        {/* Réservations récentes */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#f5efe3] p-3">
                <CarFront size={25} className="text-[#b08b50]" />
              </div>
              <h2 className="text-xl font-bold text-[#172b4d]">
                {t.recent}
              </h2>
            </div>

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
              <div className="py-12 text-center text-gray-500">
                <RefreshCw size={30} className="mx-auto mb-3 animate-spin text-[#b08b50]" />
                {t.loading}
              </div>
            ) : error ? (
              <div className="py-10 text-center text-red-600">
                <p className="mb-4">{error}</p>
                <button
                  onClick={chargerReservations}
                  className="rounded-lg bg-red-600 px-5 py-2 text-white"
                >
                  {t.retry}
                </button>
              </div>
            ) : recentes.length === 0 ? (
              <div className="py-12 text-center">
                <CarFront size={42} className="mx-auto mb-4 text-[#b08b50]" />
                <p className="mb-5 font-semibold text-[#172b4d]">{t.empty}</p>
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#172b4d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#263f68]"
                >
                  {t.explore}
                  <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentes.map((reservation) => (
                  <article
                    key={reservation.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 p-5"
                  >
                    <div>
                      <h3 className="font-bold text-[#172b4d]">
                        {reservation.voiture
                          ? `${reservation.voiture.marque || ""} ${reservation.voiture.modele || ""}`
                          : `${t.car} #${reservation.id_voiture}`}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                        <CalendarDays size={15} />
                        {reservation.dateDebut} — {reservation.dateFin}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {reservation.codeSerie || `#${reservation.id}`}
                      </p>
                    </div>

                    <span className={`rounded-full px-4 py-2 text-xs font-bold ${statutStyle(reservation.statutReservation)}`}>
                      {statutTexte(reservation.statutReservation)}
                    </span>
                  </article>
                ))}
              </div>
            )}

            {reservations.length > 0 && (
              <div className="mt-6 border-t border-gray-100 pt-5 text-center">
                <Link
                  to="/client/reservations"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#172b4d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263f68]"
                >
                  {t.all}
                  <ArrowRight size={17} />
                </Link>
              </div>
            )}
          </div>
        </section>

        <div className="mt-6 text-center text-xs text-gray-400">
          AuraCar – Votre espace client
        </div>
      </div>
    </main>
  );
}
