
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  CarFront,
  CheckCircle2,
  CreditCard,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";

const BASE_URL = "http://localhost:8000";

const textes = {
  fr: {
    titre: "Réservez votre voiture",
    sousTitre: "Complétez les détails de votre location.",
    debut: "Date de début",
    fin: "Date de fin",
    livraison: "Informations de livraison",
    ville: "Ville de livraison",
    adresse: "Adresse de livraison",
    services: "Services supplémentaires",
    aucunService: "Aucun service supplémentaire disponible.",
    contact: "Informations personnelles",
    nom: "Nom",
    prenom: "Prénom",
    email: "Adresse e-mail",
    telephone: "Téléphone",
    envoyer: "Confirmer la réservation",
    creer: "Création en cours...",
    paiement: "Finaliser le paiement",
    acompte: "Acompte à payer (50 %)",
    reste: "Reste à payer",
    modePaiement: "Mode de paiement",
    carte: "Paiement par carte",
    especes: "Paiement en espèces",
    confirmer: "Confirmer le paiement",
    traiter: "Traitement en cours...",
    total: "Total estimé",
    reduction: "Réduction client (5 %)",
    voiture: "Voiture sélectionnée",
    succesReservation: "Votre réservation a été créée.",
    succesPaiement: "Votre demande de paiement a été enregistrée.",
    attentePaiement: "Elle attend la validation de notre équipe.",
    erreurDate: "La date de fin doit être après la date de début.",
    erreurLivraison: "Veuillez remplir la ville et l'adresse de livraison.",
    erreurContact: "Veuillez remplir vos informations personnelles.",
    erreurGenerique: "Une erreur est survenue. Veuillez réessayer.",
    indisponible: "Voiture indisponible",
    retour: "Retour au catalogue",
    jours: "jours",
  },
  en: {
    titre: "Book your car",
    sousTitre: "Complete your rental details.",
    debut: "Start date",
    fin: "End date",
    livraison: "Delivery information",
    ville: "Delivery city",
    adresse: "Delivery address",
    services: "Additional services",
    aucunService: "No additional services are available.",
    contact: "Personal information",
    nom: "Last name",
    prenom: "First name",
    email: "Email address",
    telephone: "Phone number",
    envoyer: "Confirm booking",
    creer: "Creating booking...",
    paiement: "Complete payment",
    acompte: "Deposit to pay (50%)",
    reste: "Remaining balance",
    modePaiement: "Payment method",
    carte: "Card payment",
    especes: "Cash payment",
    confirmer: "Confirm payment",
    traiter: "Processing...",
    total: "Estimated total",
    reduction: "Customer discount (5%)",
    voiture: "Selected car",
    succesReservation: "Your booking was created.",
    succesPaiement: "Your payment request was recorded.",
    attentePaiement: "It is awaiting approval from our team.",
    erreurDate: "The end date must be after the start date.",
    erreurLivraison: "Enter the delivery city and address.",
    erreurContact: "Complete your personal information.",
    erreurGenerique: "Something went wrong. Please try again.",
    indisponible: "Car unavailable",
    retour: "Back to catalogue",
    jours: "days",
  },
  ar: {
    titre: "احجز سيارتك",
    sousTitre: "أكمل تفاصيل الاستئجار.",
    debut: "تاريخ البداية",
    fin: "تاريخ النهاية",
    livraison: "معلومات التسليم",
    ville: "مدينة التسليم",
    adresse: "عنوان التسليم",
    services: "خدمات إضافية",
    aucunService: "لا توجد خدمات إضافية متاحة.",
    contact: "المعلومات الشخصية",
    nom: "النسب",
    prenom: "الاسم الشخصي",
    email: "البريد الإلكتروني",
    telephone: "رقم الهاتف",
    envoyer: "تأكيد الحجز",
    creer: "جاري إنشاء الحجز...",
    paiement: "إتمام الدفع",
    acompte: "التسبيق المطلوب (50٪)",
    reste: "المبلغ المتبقي",
    modePaiement: "طريقة الدفع",
    carte: "الدفع بالبطاقة",
    especes: "الدفع نقدا",
    confirmer: "تأكيد الدفع",
    traiter: "جاري المعالجة...",
    total: "المجموع التقديري",
    reduction: "تخفيض العميل (5٪)",
    voiture: "السيارة المختارة",
    succesReservation: "تم إنشاء الحجز.",
    succesPaiement: "تم تسجيل طلب الدفع.",
    attentePaiement: "الطلب في انتظار مصادقة فريقنا.",
    erreurDate: "يجب أن يكون تاريخ النهاية بعد تاريخ البداية.",
    erreurLivraison: "أدخل مدينة وعنوان التسليم.",
    erreurContact: "أكمل معلوماتك الشخصية.",
    erreurGenerique: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    indisponible: "السيارة غير متوفرة",
    retour: "العودة إلى السيارات",
    jours: "أيام",
  },
};

// Convertit une date en AAAA-MM-JJ en utilisant la date locale.
function dateLocaleISO(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");

  return `${annee}-${mois}-${jour}`;
}

// Ajoute un jour sans provoquer de décalage de fuseau horaire.
function ajouterUnJour(dateISO) {
  if (!dateISO) return "";

  const [annee, mois, jour] = dateISO.split("-").map(Number);
  const date = new Date(annee, mois - 1, jour);

  date.setDate(date.getDate() + 1);

  return dateLocaleISO(date);
}

// Calcule la différence entre deux dates civiles.
function calculerNombreJours(debutISO, finISO) {
  if (!debutISO || !finISO) return 0;

  const [anneeDebut, moisDebut, jourDebut] = debutISO
    .split("-")
    .map(Number);

  const [anneeFin, moisFin, jourFin] = finISO
    .split("-")
    .map(Number);

  const debutUTC = Date.UTC(
    anneeDebut,
    moisDebut - 1,
    jourDebut
  );

  const finUTC = Date.UTC(
    anneeFin,
    moisFin - 1,
    jourFin
  );

  return Math.max(
    Math.round((finUTC - debutUTC) / 86400000),
    0
  );
}

function prixFormatte(prix, langue) {
  const locale =
    langue === "ar" ? "ar-MA" : langue === "en" ? "en-US" : "fr-FR";

  return `${new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(Number(prix || 0))} DH`;
}

export default function Reservation() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { lang } = useLang();

  const t = textes[lang] || textes.fr;
  const direction = lang === "ar" ? "rtl" : "ltr";

  const [voiture, setVoiture] = useState(null);
  const [services, setServices] = useState([]);
  const [servicesChoisis, setServicesChoisis] = useState([]);
  const [reservation, setReservation] = useState(null);
  const [paiementEffectue, setPaiementEffectue] = useState(false);
  const [modePaiement, setModePaiement] = useState("par carte");

  const [chargement, setChargement] = useState(true);
  const [chargementReservation, setChargementReservation] = useState(false);
  const [chargementPaiement, setChargementPaiement] = useState(false);

  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState(() => {
    const aujourdHui = dateLocaleISO(new Date());

    return {
      dateDebut: aujourdHui,
      dateFin: ajouterUnJour(aujourdHui),
      villeLivraison: "",
      adresseLivraison: "",
      nom: user?.nom || "",
      prenom: user?.prenom || "",
      email: user?.email || "",
      telephone: user?.telephone || "",
    };
  });

  const aujourdHui = dateLocaleISO(new Date());

  useEffect(() => {
    if (!user) return;

    setForm((precedent) => ({
      ...precedent,
      nom: user.nom || precedent.nom,
      prenom: user.prenom || precedent.prenom,
      email: user.email || precedent.email,
      telephone: user.telephone || precedent.telephone,
    }));
  }, [user]);

  useEffect(() => {
    let actif = true;

    async function chargerDonnees() {
      setChargement(true);
      setErreur("");

      const [resultatVoiture, resultatServices] = await Promise.allSettled([
        api.get(`/voitures/${id}`),
        api.get("/services-supplementaires"),
      ]);

      if (!actif) return;

      if (resultatVoiture.status === "fulfilled") {
        const donnee =
          resultatVoiture.value.data?.voiture ||
          resultatVoiture.value.data;

        setVoiture(donnee);
      } else {
        setErreur(
          resultatVoiture.reason?.response?.data?.message ||
            "Voiture introuvable ou indisponible."
        );
      }

      if (resultatServices.status === "fulfilled") {
        const liste = resultatServices.value.data;
        setServices(Array.isArray(liste) ? liste : []);
      } else {
        setServices([]);
      }

      setChargement(false);
    }

    chargerDonnees();

    return () => {
      actif = false;
    };
  }, [id]);

  const nombreJours = useMemo(
    () => calculerNombreJours(form.dateDebut, form.dateFin),
    [form.dateDebut, form.dateFin]
  );

  const prixJournalier = Number(voiture?.prixParJour || 0);

  const montantServices = services
    .filter((service) =>
      servicesChoisis.includes(Number(service.id))
    )
    .reduce((somme, service) => somme + Number(service.prix || 0), 0);

  const sousTotal = nombreJours * prixJournalier + montantServices;

  const montantReduction = isAuthenticated
    ? Math.round(sousTotal * 5) / 100
    : 0;

  const montantTotal = sousTotal - montantReduction;

  const totalConfirme = Number(
    reservation?.montantFinal ?? montantTotal
  );

  const montantAcompte = Number(
    reservation?.acompteAPayer ?? Math.round(totalConfirme * 50) / 100
  );

  const resteAPayer = Math.max(totalConfirme - montantAcompte, 0);

  // Gestion des champs du formulaire et des dates.
  function changerChamp(event) {
    const { name, value } = event.target;

    setForm((precedent) => {
      const nouveauFormulaire = {
        ...precedent,
        [name]: value,
      };

      // Si la date de début dépasse la date de fin,
      // on décale automatiquement la date de fin au lendemain.
      if (
        name === "dateDebut" &&
        value &&
        (!precedent.dateFin || precedent.dateFin <= value)
      ) {
        nouveauFormulaire.dateFin = ajouterUnJour(value);
      }

      return nouveauFormulaire;
    });

    setErreur("");
  }

  function lireErreur(reponse) {
    const erreurs = reponse.response?.data?.errors;

    if (erreurs) {
      const premiereErreur = Object.values(erreurs)[0];

      if (Array.isArray(premiereErreur)) return premiereErreur[0];
    }

    return reponse.response?.data?.message || t.erreurGenerique;
  }

  async function envoyerReservation(event) {
    event.preventDefault();
    setErreur("");
    setMessage("");

    if (!voiture?.id) {
      setErreur(t.indisponible);
      return;
    }

    if (
      !form.dateDebut ||
      !form.dateFin ||
      form.dateDebut < aujourdHui ||
      form.dateFin <= form.dateDebut
    ) {
      setErreur(t.erreurDate);
      return;
    }

    if (!form.villeLivraison.trim() || !form.adresseLivraison.trim()) {
      setErreur(t.erreurLivraison);
      return;
    }

    if (
      !form.nom.trim() ||
      !form.prenom.trim() ||
      !form.email.trim() ||
      !form.telephone.trim()
    ) {
      setErreur(t.erreurContact);
      return;
    }

    const donnees = {
      id_voiture: voiture.id,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      villeLivraison: form.villeLivraison.trim(),
      adresseLivraison: form.adresseLivraison.trim(),
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim(),
      services: servicesChoisis.map((serviceId) => ({
        id: serviceId,
        quantite: 1,
      })),
    };

    try {
      setChargementReservation(true);

      const { data } = await api.post("/reservations", donnees);

      if (!data?.reservation?.id) {
        throw new Error("La réponse de réservation est invalide.");
      }

      setReservation(data);
      setMessage(t.succesReservation);
    } catch (reponse) {
      setErreur(lireErreur(reponse));
    } finally {
      setChargementReservation(false);
    }
  }

  async function envoyerPaiement() {
    const reservationId = reservation?.reservation?.id;
    const codeSerie = reservation?.reservation?.codeSerie;

    if (!reservationId) {
      setErreur(t.erreurGenerique);
      return;
    }

    const donnees = {
      id_reservation: reservationId,
      modePaiement,
    };

    if (!isAuthenticated) {
      donnees.email = form.email.trim();
      donnees.codeSerie = codeSerie;
    }

    try {
      setErreur("");
      setChargementPaiement(true);

      await api.post("/paiements", donnees);

      setPaiementEffectue(true);
      setMessage(t.succesPaiement);
    } catch (reponse) {
      setErreur(lireErreur(reponse));
    } finally {
      setChargementPaiement(false);
    }
  }

  function imageVoiture() {
    const image =
      voiture?.images?.find((item) => item.est_principale) ||
      voiture?.images?.[0];

    const chemin = image?.chemin || voiture?.cheminImage || voiture?.url;

    if (!chemin) return "";
    if (chemin.startsWith("http")) return chemin;
    if (chemin.startsWith("/")) return `${BASE_URL}${chemin}`;
    if (chemin.startsWith("storage/")) return `${BASE_URL}/${chemin}`;

    return `${BASE_URL}/storage/${chemin}`;
  }

  if (chargement) {
    return (
      <main
        dir={direction}
        className="flex min-h-[70vh] items-center justify-center bg-[#0B1017] text-cyan-300"
      >
        <LoaderCircle className="animate-spin" size={38} />
      </main>
    );
  }

  if (!voiture) {
    return (
      <main
        dir={direction}
        className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center gap-5 bg-[#0B1017] px-6 text-center text-white"
      >
        <CarFront size={48} className="text-cyan-400" />
        <h1 className="text-3xl font-bold">{t.indisponible}</h1>
        <p className="text-slate-300">{erreur}</p>
        <Link
          to="/catalogue"
          className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-[#0B1017]"
        >
          {t.retour}
        </Link>
      </main>
    );
  }

  return (
    <main
      dir={direction}
      className="min-h-screen bg-[#0B1017] px-4 py-10 text-white sm:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            AuraCar
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t.titre}</h1>
          <p className="mt-2 text-slate-300">{t.sousTitre}</p>
        </header>

        {erreur && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-400/40 bg-red-400/10 p-4 text-red-200"
          >
            {erreur}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-emerald-200"
          >
            {message}
          </div>
        )}

        {paiementEffectue ? (
          <section className="rounded-2xl border border-cyan-400/30 bg-[#101823] p-8 text-center">
            <CheckCircle2 className="mx-auto text-cyan-300" size={48} />
            <h2 className="mt-4 text-2xl font-bold">{t.succesPaiement}</h2>
            <p className="mt-2 text-slate-300">{t.attentePaiement}</p>
            <p className="mt-5 text-cyan-300">
              {reservation?.reservation?.codeSerie}
            </p>
          </section>
        ) : (
          <div className="grid gap-7 lg:grid-cols-[1.5fr_0.8fr]">
            <section className="rounded-2xl border border-white/10 bg-[#101823] p-5 sm:p-8">
              {!reservation ? (
                <form onSubmit={envoyerReservation} className="space-y-6">
                  <h2 className="text-xl font-semibold">
                    <CalendarDays
                      className="me-2 inline text-cyan-400"
                      size={20}
                    />
                    {t.debut} / {t.fin}
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-2 text-sm">
                      {t.debut}
                      <input
                        className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white [color-scheme:dark]"
                        style={{ colorScheme: "dark" }}
                        type="date"
                        name="dateDebut"
                        min={aujourdHui}
                        value={form.dateDebut}
                        onChange={changerChamp}
                        required
                      />
                    </label>

                    <label className="grid gap-2 text-sm">
                      {t.fin}
                      <input
                        className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white [color-scheme:dark]"
                        style={{ colorScheme: "dark" }}
                        type="date"
                        name="dateFin"
                        min={ajouterUnJour(form.dateDebut)}
                        value={form.dateFin}
                        onChange={changerChamp}
                        required
                      />
                    </label>
                  </div>

                  <h2 className="pt-3 text-xl font-semibold">
                    <MapPin
                      className="me-2 inline text-cyan-400"
                      size={20}
                    />
                    {t.livraison}
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-2 text-sm">
                      {t.ville}
                      <input
                        className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        type="text"
                        name="villeLivraison"
                        value={form.villeLivraison}
                        onChange={changerChamp}
                        required
                      />
                    </label>

                    <label className="grid gap-2 text-sm">
                      {t.adresse}
                      <input
                        className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                        type="text"
                        name="adresseLivraison"
                        value={form.adresseLivraison}
                        onChange={changerChamp}
                        required
                      />
                    </label>
                  </div>

                  <fieldset className="space-y-3">
                    <legend className="mb-3 text-xl font-semibold">
                      <CreditCard
                        className="me-2 inline text-cyan-400"
                        size={20}
                      />
                      {t.services}
                    </legend>

                    {services.length === 0 ? (
                      <p className="rounded-xl border border-white/10 bg-[#0B1017] p-4 text-sm text-slate-300">
                        {t.aucunService}
                      </p>
                    ) : (
                      services.map((service) => {
                        const serviceId = Number(service.id);
                        const choisi = servicesChoisis.includes(serviceId);

                        return (
                          <label
                            key={service.id}
                            className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1017] p-4"
                          >
                            <span className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={choisi}
                                onChange={(event) => {
                                  setServicesChoisis((precedents) =>
                                    event.target.checked
                                      ? precedents.includes(serviceId)
                                        ? precedents
                                        : [...precedents, serviceId]
                                      : precedents.filter(
                                          (valeur) => valeur !== serviceId
                                        )
                                  );
                                }}
                              />
                              <span>
                                <strong>{service.nom}</strong>
                                {service.description && (
                                  <small className="mt-1 block text-slate-400">
                                    {service.description}
                                  </small>
                                )}
                              </span>
                            </span>
                            <strong className="whitespace-nowrap text-cyan-300">
                              {prixFormatte(service.prix, lang)}
                            </strong>
                          </label>
                        );
                      })
                    )}
                  </fieldset>

                  <h2 className="pt-3 text-xl font-semibold">
                    <UserRound
                      className="me-2 inline text-cyan-400"
                      size={20}
                    />
                    {t.contact}
                  </h2>

                  {isAuthenticated && (
                    <p className="rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4 text-sm text-slate-200">
                      Les coordonnées de votre compte sont préremplies. Vous
                      pouvez les vérifier ou les compléter.
                    </p>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      ["nom", t.nom, "text", "family-name"],
                      ["prenom", t.prenom, "text", "given-name"],
                      ["email", t.email, "email", "email"],
                      ["telephone", t.telephone, "tel", "tel"],
                    ].map(([name, label, type, autoComplete]) => (
                      <label key={name} className="grid gap-2 text-sm">
                        {label}
                        <input
                          className="rounded-xl border border-white/10 bg-[#0B1017] px-4 py-3 text-white"
                          type={type}
                          name={name}
                          value={form[name]}
                          onChange={changerChamp}
                          autoComplete={autoComplete}
                          required
                        />
                      </label>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={chargementReservation}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-[#0B1017] disabled:opacity-60"
                  >
                    {chargementReservation ? (
                      <>
                        <LoaderCircle className="animate-spin" size={18} />
                        {t.creer}
                      </>
                    ) : (
                      <>
                        {t.envoyer}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <section className="space-y-6">
                  <h2 className="text-2xl font-bold">{t.paiement}</h2>

                  <div className="rounded-xl bg-[#0B1017] p-5">
                    <p className="text-slate-300">{t.total}</p>
                    <p className="mt-2 text-xl font-bold text-white">
                      {prixFormatte(totalConfirme, lang)}
                    </p>

                    <div className="mt-4 flex justify-between gap-3 border-t border-white/10 pt-4">
                      <span className="text-slate-300">{t.acompte}</span>
                      <strong className="text-cyan-300">
                        {prixFormatte(montantAcompte, lang)}
                      </strong>
                    </div>

                    <div className="mt-3 flex justify-between gap-3">
                      <span className="text-slate-300">{t.reste}</span>
                      <strong className="text-cyan-300">
                        {prixFormatte(resteAPayer, lang)}
                      </strong>
                    </div>
                  </div>

                  <fieldset className="space-y-3">
                    <legend className="mb-3 font-semibold">
                      {t.modePaiement}
                    </legend>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-4">
                      <input
                        type="radio"
                        name="modePaiement"
                        value="par carte"
                        checked={modePaiement === "par carte"}
                        onChange={(event) =>
                          setModePaiement(event.target.value)
                        }
                      />
                      <CreditCard className="text-cyan-300" size={20} />
                      {t.carte}
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 p-4">
                      <input
                        type="radio"
                        name="modePaiement"
                        value="par especes"
                        checked={modePaiement === "par especes"}
                        onChange={(event) =>
                          setModePaiement(event.target.value)
                        }
                      />
                      <Banknote className="text-cyan-300" size={20} />
                      {t.especes}
                    </label>
                  </fieldset>

                  <button
                    type="button"
                    onClick={envoyerPaiement}
                    disabled={chargementPaiement}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-bold text-[#0B1017] disabled:opacity-60"
                  >
                    {chargementPaiement ? (
                      <>
                        <LoaderCircle className="animate-spin" size={18} />
                        {t.traiter}
                      </>
                    ) : (
                      <>
                        {t.confirmer}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </section>
              )}
            </section>

            <aside className="h-fit overflow-hidden rounded-2xl border border-white/10 bg-[#101823]">
              {imageVoiture() ? (
                <img
                  src={imageVoiture()}
                  alt={`${voiture.marque || ""} ${voiture.modele || ""}`}
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="grid h-56 place-items-center bg-[#0B1017] text-cyan-300">
                  <CarFront size={48} />
                </div>
              )}

              <div className="space-y-4 p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  {t.voiture}
                </p>
                <h2 className="text-2xl font-bold">
                  {voiture.marque} {voiture.modele}
                </h2>

                <div className="flex justify-between gap-3 text-sm text-slate-300">
                  <span>
                    {nombreJours} {t.jours}
                  </span>
                  <span>{prixFormatte(prixJournalier, lang)} / jour</span>
                </div>

                {montantServices > 0 && (
                  <div className="flex justify-between gap-3 text-sm text-slate-300">
                    <span>{t.services}</span>
                    <span>{prixFormatte(montantServices, lang)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-white/10 pt-4 font-semibold">
                  <span>{t.total}</span>
                  <span className="text-cyan-300">
                    {prixFormatte(totalConfirme, lang)}
                  </span>
                </div>

                {montantReduction > 0 && (
                  <div className="flex justify-between text-sm text-emerald-300">
                    <span>{t.reduction}</span>
                    <span>-{prixFormatte(montantReduction, lang)}</span>
                  </div>
                )}

                {reservation && (
                  <>
                    <div className="flex justify-between border-t border-white/10 pt-4 text-sm">
                      <span>{t.acompte}</span>
                      <span className="text-cyan-300">
                        {prixFormatte(montantAcompte, lang)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>{t.reste}</span>
                      <span className="text-cyan-300">
                        {prixFormatte(resteAPayer, lang)}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-sm text-slate-300">
                  <ShieldCheck className="text-cyan-300" size={18} />
                  AuraCar
                </div>

                <Link
                  to={`/voitures/${id}`}
                  className="flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200"
                >
                  <ArrowLeft size={16} />
                  {t.retour}
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
