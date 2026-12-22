
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  CarFront,
  UserRound,
  Mail,
  Phone,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  LoaderCircle,
  ArrowRight
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";

const BASE_URL = "http://localhost:8000";

const translations = {
  fr: {
    eyebrow: "AURA CAR EXPERIENCE",
    title: "Réservez votre voiture",
    subtitle: "L'élégance de votre prochain voyage commence ici.",
    home: "Accueil",
    catalogue: "Catalogue",
    booking: "Réservation",
    bookingInfo: "Vos informations",
    payment: "Paiement",
    paymentInfo: "Dernière étape",
    formTitle: "Détails de réservation",
    formSubtitle: "Organisez votre location en quelques instants.",
    dates: "Dates de location",
    start: "Date de début",
    end: "Date de fin",
    delivery: "Informations de livraison",
    city: "Ville de livraison",
    cityPlaceholder: "Ex. Rabat",
    address: "Adresse de livraison",
    addressPlaceholder: "Votre adresse complète",
    deliveryDate: "Date de livraison",
    contact: "Informations personnelles",
    logged: "Vos informations seront récupérées depuis votre compte.",
    lastname: "Nom",
    firstname: "Prénom",
    email: "Adresse e-mail",
    phone: "Téléphone",
    submit: "Confirmer la réservation",
    creating: "Création en cours...",
    success: "Votre réservation a été créée.",
    errorDates: "La date de fin doit être après la date de début.",
    errorDelivery: "La livraison ne peut pas être prévue avant le début de la location.",
    errorContact: "Veuillez remplir toutes vos informations personnelles.",
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
    errorDeliveryInfo: "Veuillez remplir les informations de livraison.",
    unavailable: "Voiture indisponible",
    unavailableText: "Cette voiture est introuvable ou n'est pas disponible pour le moment.",
    backCatalogue: "Retour au catalogue",
    loading: "Chargement de votre réservation...",
    paymentTitle: "Finaliser le paiement",
    paymentSubtitle: "Choisissez votre mode de paiement.",
    deposit: "Acompte à payer",
    paymentMode: "Mode de paiement",
    card: "Paiement par carte",
    cardDesc: "Paiement par carte bancaire",
    cash: "Paiement en espèces",
    cashDesc: "Paiement en espèces",
    paymentNote: "Votre demande de paiement sera enregistrée et soumise à la validation de l'administration.",
    confirmPayment: "Confirmer le paiement",
    processing: "Traitement en cours...",
    paymentSuccess: "Votre paiement a été enregistré.",
    paymentWait: "Votre paiement est en attente de validation par notre équipe.",
    confirmation: "Demande de réservation enregistrée",
    code: "Votre code de réservation",
    selectedCar: "Voiture sélectionnée",
    selection: "Votre sélection",
    category: "Catégorie de voiture",
    perDay: "Prix par jour",
    duration: "Durée de location",
    days: "jours",
    total: "Total estimé",
    trust: "Votre demande est traitée en toute sécurité.",
    backDetails: "Retour aux détails du véhicule",
    secure: "Réservation sécurisée",
    exclusive: "UNE EXPÉRIENCE DE LOCATION EXCLUSIVE",
    estimated: "Estimation de votre location",
    reservationNumber: "Numéro de réservation",
    paymentRecorded: "Paiement enregistré",
    backHome: "Retour à l'accueil"
  },

  en: {
    eyebrow: "AURA CAR EXPERIENCE",
    title: "Book your car",
    subtitle: "The elegance of your next journey starts here.",
    home: "Home",
    catalogue: "Catalogue",
    booking: "Booking",
    bookingInfo: "Your information",
    payment: "Payment",
    paymentInfo: "Final step",
    formTitle: "Booking details",
    formSubtitle: "Organize your rental in just a few moments.",
    dates: "Rental dates",
    start: "Start date",
    end: "End date",
    delivery: "Delivery information",
    city: "Delivery city",
    cityPlaceholder: "E.g. Rabat",
    address: "Delivery address",
    addressPlaceholder: "Your full address",
    deliveryDate: "Delivery date",
    contact: "Personal information",
    logged: "Your information will be retrieved from your account.",
    lastname: "Last name",
    firstname: "First name",
    email: "Email address",
    phone: "Phone number",
    submit: "Confirm booking",
    creating: "Creating booking...",
    success: "Your booking has been created.",
    errorDates: "The end date must be after the start date.",
    errorDelivery: "Delivery cannot be scheduled before the rental starts.",
    errorContact: "Please complete all your personal information.",
    errorGeneric: "An error occurred. Please try again.",
    errorDeliveryInfo: "Please complete the delivery information.",
    unavailable: "Car unavailable",
    unavailableText: "This car could not be found or is currently unavailable.",
    backCatalogue: "Back to catalogue",
    loading: "Loading your booking...",
    paymentTitle: "Complete your payment",
    paymentSubtitle: "Choose your payment method.",
    deposit: "Deposit to pay",
    paymentMode: "Payment method",
    card: "Card payment",
    cardDesc: "Pay by bank card",
    cash: "Cash payment",
    cashDesc: "Pay in cash",
    paymentNote: "Your payment request will be recorded and submitted for administrative approval.",
    confirmPayment: "Confirm payment",
    processing: "Processing...",
    paymentSuccess: "Your payment has been recorded.",
    paymentWait: "Your payment is awaiting approval from our team.",
    confirmation: "Booking request recorded",
    code: "Your booking code",
    selectedCar: "Selected car",
    selection: "Your selection",
    category: "Car category",
    perDay: "Price per day",
    duration: "Rental duration",
    days: "days",
    total: "Estimated total",
    trust: "Your request is processed securely.",
    backDetails: "Back to vehicle details",
    secure: "Secure booking",
    exclusive: "AN EXCLUSIVE RENTAL EXPERIENCE",
    estimated: "Your rental estimate",
    reservationNumber: "Booking number",
    paymentRecorded: "Payment recorded",
    backHome: "Back to home"
  },

  ar: {
    eyebrow: "تجربة أورا كار",
    title: "احجز سيارتك",
    subtitle: "تبدأ أناقة رحلتك القادمة من هنا.",
    home: "الرئيسية",
    catalogue: "السيارات",
    booking: "الحجز",
    bookingInfo: "معلوماتك",
    payment: "الدفع",
    paymentInfo: "الخطوة الأخيرة",
    formTitle: "تفاصيل الحجز",
    formSubtitle: "أدخل معلومات استئجار السيارة.",
    dates: "تواريخ الاستئجار",
    start: "تاريخ البداية",
    end: "تاريخ النهاية",
    delivery: "معلومات التسليم",
    city: "مدينة التسليم",
    cityPlaceholder: "مثال: الرباط",
    address: "عنوان التسليم",
    addressPlaceholder: "عنوانك الكامل",
    deliveryDate: "تاريخ التسليم",
    contact: "المعلومات الشخصية",
    logged: "سيتم استخدام المعلومات الموجودة في حسابك.",
    lastname: "النسب",
    firstname: "الاسم الشخصي",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    submit: "تأكيد الحجز",
    creating: "جاري إنشاء الحجز...",
    success: "تم إنشاء حجزك بنجاح.",
    errorDates: "يجب أن يكون تاريخ النهاية بعد تاريخ البداية.",
    errorDelivery: "لا يمكن تحديد التسليم قبل بداية الاستئجار.",
    errorContact: "يرجى إدخال جميع معلوماتك الشخصية.",
    errorGeneric: "حدث خطأ. المرجو المحاولة مرة أخرى.",
    errorDeliveryInfo: "يرجى إدخال معلومات التسليم.",
    unavailable: "السيارة غير متوفرة",
    unavailableText: "لم يتم العثور على هذه السيارة أو أنها غير متوفرة حاليا.",
    backCatalogue: "العودة إلى السيارات",
    loading: "جاري تحميل الحجز...",
    paymentTitle: "إتمام الدفع",
    paymentSubtitle: "اختر طريقة الدفع المناسبة.",
    deposit: "التسبيق المطلوب",
    paymentMode: "طريقة الدفع",
    card: "الدفع بالبطاقة",
    cardDesc: "الدفع بواسطة البطاقة البنكية",
    cash: "الدفع نقدا",
    cashDesc: "الدفع نقدا",
    paymentNote: "سيتم تسجيل طلب الدفع وإرساله إلى الإدارة للمصادقة عليه.",
    confirmPayment: "تأكيد الدفع",
    processing: "جاري المعالجة...",
    paymentSuccess: "تم تسجيل الدفع الخاص بك.",
    paymentWait: "الدفع الخاص بك في انتظار مصادقة فريقنا.",
    confirmation: "تم تسجيل طلب الحجز",
    code: "رمز الحجز الخاص بك",
    selectedCar: "السيارة المختارة",
    selection: "اختيارك",
    category: "فئة السيارة",
    perDay: "السعر لليوم",
    duration: "مدة الاستئجار",
    days: "أيام",
    total: "المجموع التقديري",
    trust: "تتم معالجة طلبك بأمان.",
    backDetails: "العودة إلى تفاصيل السيارة",
    secure: "حجز آمن",
    exclusive: "تجربة استئجار حصرية",
    estimated: "تقدير تكلفة الاستئجار",
    reservationNumber: "رقم الحجز",
    paymentRecorded: "تم تسجيل الدفع",
    backHome: "العودة إلى الرئيسية"
  }
};

function Reservation() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { lang } = useLang();

  const tr = translations[lang] || translations.fr;
  const direction = lang === "ar" ? "rtl" : "ltr";

  const formatDate = (date) => {
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, "0");
    const jour = String(date.getDate()).padStart(2, "0");

    return `${annee}-${mois}-${jour}`;
  };

  const ajouterUnJour = (date) => {
    const nouvelleDate = new Date(`${date}T12:00:00`);
    nouvelleDate.setDate(nouvelleDate.getDate() + 1);
    return formatDate(nouvelleDate);
  };

  const [voiture, setVoiture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [reservation, setReservation] = useState(null);
  const [paiementEffectue, setPaiementEffectue] = useState(false);

  const [chargementReservation, setChargementReservation] = useState(false);
  const [chargementPaiement, setChargementPaiement] = useState(false);

  const [form, setForm] = useState(() => {
    const aujourdHui = formatDate(new Date());

    return {
      dateDebut: aujourdHui,
      dateFin: ajouterUnJour(aujourdHui),
      villeLivraison: "",
      adresseLivraison: "",
      dateLivraison: aujourdHui,
      nom: "",
      prenom: "",
      email: "",
      telephone: ""
    };
  });

  const [modePaiement, setModePaiement] = useState("par carte");

  // Chargement des informations de la voiture
  useEffect(() => {
    let actif = true;

    const chargerVoiture = async () => {
      try {
        setLoading(true);
        setErreur("");

        const response = await api.get(`/voitures/${id}`);

        if (!actif) return;

        const voitureRecuperee =
          response.data?.voiture || response.data;

        if (!voitureRecuperee?.id) {
          throw new Error("Voiture introuvable");
        }

        setVoiture(voitureRecuperee);
      } catch (error) {
        if (actif) {
          setErreur(
            error.response?.data?.message || tr.unavailableText
          );
        }
      } finally {
        if (actif) {
          setLoading(false);
        }
      }
    };

    chargerVoiture();

    return () => {
      actif = false;
    };
  }, [id]);

  // Récupération des informations du client connecté
  useEffect(() => {
    if (isAuthenticated && user) {
      setForm((ancien) => ({
        ...ancien,
        nom: user.nom || "",
        prenom: user.prenom || "",
        email: user.email || "",
        telephone: user.telephone || ""
      }));
    }
  }, [isAuthenticated, user]);

  // La livraison ne peut pas être antérieure au début de la location
  useEffect(() => {
    if (form.dateLivraison < form.dateDebut) {
      setForm((ancien) => ({
        ...ancien,
        dateLivraison: ancien.dateDebut
      }));
    }
  }, [form.dateDebut, form.dateLivraison]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((ancien) => ({
      ...ancien,
      [name]: value
    }));

    setErreur("");
  };

  // Affichage des erreurs retournées par Laravel
  const obtenirErreur = (error) => {
    const data = error.response?.data;

    if (data?.errors) {
      const premiereErreur = Object.values(data.errors)[0];

      if (Array.isArray(premiereErreur)) {
        return premiereErreur[0];
      }
    }

    return data?.message || tr.errorGeneric;
  };

  // Récupération de l'image de la voiture
  const getImage = () => {
    if (!voiture) return "";

    const imagePrincipale =
      voiture.images?.find((image) => image.est_principale) ||
      voiture.images?.[0];

    const chemin =
      imagePrincipale?.chemin ||
      voiture.cheminImage ||
      voiture.url;

    if (!chemin) return "";

    if (chemin.startsWith("http")) {
      return chemin;
    }

    if (chemin.startsWith("/")) {
      return `${BASE_URL}${chemin}`;
    }

    if (chemin.startsWith("storage/")) {
      return `${BASE_URL}/${chemin}`;
    }

    return `${BASE_URL}/storage/${chemin}`;
  };

  // Calcul de la durée de location
  const nombreJours = () => {
    if (!form.dateDebut || !form.dateFin) return 0;

    const debut = new Date(`${form.dateDebut}T12:00:00`);
    const fin = new Date(`${form.dateFin}T12:00:00`);

    return Math.max(
      Math.ceil((fin - debut) / 86400000),
      0
    );
  };

  const prixJournalier = Number(voiture?.prixParJour || 0);

  const prixTotal = nombreJours() * prixJournalier;

  const montantAcompte =
    reservation?.reservation?.acompteAPayer ??
    reservation?.reservation?.montantFinal ??
    reservation?.acompteAPayer ??
    prixTotal * 0.5;

  const formatPrix = (prix) => {
    return (
      new Intl.NumberFormat(
        lang === "ar"
          ? "ar-MA"
          : lang === "en"
          ? "en-US"
          : "fr-FR"
      ).format(Number(prix || 0)) + " DH"
    );
  };

  // Création de la réservation
  const handleReservation = async (e) => {
    e.preventDefault();

    setErreur("");
    setMessage("");

    if (!voiture?.id) {
      setErreur(tr.unavailableText);
      return;
    }

    if (
      !form.dateDebut ||
      !form.dateFin ||
      form.dateFin <= form.dateDebut
    ) {
      setErreur(tr.errorDates);
      return;
    }

    if (
      !form.dateLivraison ||
      form.dateLivraison < form.dateDebut
    ) {
      setErreur(tr.errorDelivery);
      return;
    }

    if (
      !form.villeLivraison.trim() ||
      !form.adresseLivraison.trim()
    ) {
      setErreur(tr.errorDeliveryInfo);
      return;
    }

    if (
      !isAuthenticated &&
      (
        !form.nom.trim() ||
        !form.prenom.trim() ||
        !form.email.trim() ||
        !form.telephone.trim()
      )
    ) {
      setErreur(tr.errorContact);
      return;
    }

    const donnees = {
      id_voiture: voiture.id,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      villeLivraison: form.villeLivraison.trim(),
      adresseLivraison: form.adresseLivraison.trim(),
      dateLivraison: form.dateLivraison
    };

    if (!isAuthenticated) {
      donnees.nom = form.nom.trim();
      donnees.prenom = form.prenom.trim();
      donnees.email = form.email.trim();
      donnees.telephone = form.telephone.trim();
    }

    try {
      setChargementReservation(true);

      const response = await api.post("/reservations", donnees);

      const nouvelleReservation = response.data?.reservation;

      if (!nouvelleReservation?.id) {
        throw new Error("Réponse de réservation invalide.");
      }

      setReservation(response.data);
      setMessage(tr.success);
    } catch (error) {
      setErreur(
        error.response
          ? obtenirErreur(error)
          : tr.errorGeneric
      );
    } finally {
      setChargementReservation(false);
    }
  };

  // Enregistrement du paiement
  const handlePaiement = async () => {
    const idReservation = reservation?.reservation?.id;
    const codeSerie = reservation?.reservation?.codeSerie;

    if (!idReservation) {
      setErreur(tr.errorGeneric);
      return;
    }

    if (
      !isAuthenticated &&
      (!form.email.trim() || !codeSerie)
    ) {
      setErreur(tr.errorContact);
      return;
    }

    try {
      setErreur("");
      setChargementPaiement(true);

      const donnees = {
        id_reservation: idReservation,
        modePaiement
      };

      if (!isAuthenticated) {
        donnees.email = form.email.trim();
        donnees.codeSerie = codeSerie;
      }

      await api.post("/paiements", donnees);

      setPaiementEffectue(true);
    } catch (error) {
      setErreur(
        error.response
          ? obtenirErreur(error)
          : tr.errorGeneric
      );
    } finally {
      setChargementPaiement(false);
    }
  };

  const styles = `
    .reservation-page {
      --navy: #101d32;
      --gold: #c89a55;
      --gold-light: #e2c28e;
      background: #f2f0eb;
      color: var(--navy);
      min-height: 100vh;
      padding-bottom: 85px;
      font-family: "DM Sans", sans-serif;
    }

    .reservation-page * {
      box-sizing: border-box;
    }

    .reservation-hero {
      min-height: 450px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: white;
      overflow: hidden;
      padding: 65px 20px;
      background:
        linear-gradient(90deg, rgba(7,17,31,.91), rgba(10,25,45,.75)),
        url("https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=85");
      background-position: center;
      background-size: cover;
    }

    .reservation-hero::after {
      content: "";
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 120px;
      height: 3px;
      background: var(--gold);
    }

    .reservation-hero-content {
      position: relative;
      z-index: 1;
      max-width: 850px;
    }

    .reservation-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--gold-light);
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 4px;
      text-transform: uppercase;
      margin-bottom: 24px;
    }

    .reservation-eyebrow::before,
    .reservation-eyebrow::after {
      content: "";
      width: 28px;
      height: 1px;
      background: var(--gold);
    }

    .reservation-hero h1 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(43px, 7vw, 76px);
      line-height: 1.12;
      font-weight: 500;
      margin: 0 0 20px;
    }

    .reservation-hero p {
      color: #e1e5eb;
      font-size: 16px;
      margin: 0;
    }

    .reservation-breadcrumb {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 14px;
      margin-top: 35px;
      color: var(--gold-light);
      font-size: 12px;
    }

    .reservation-breadcrumb a {
      color: white;
      text-decoration: none;
    }

    .reservation-breadcrumb a:hover {
      color: var(--gold-light);
    }

    .reservation-main {
      width: min(1240px, 92%);
      margin: 55px auto 0;
    }

    .reservation-intro {
      text-align: center;
      margin-bottom: 38px;
    }

    .reservation-intro > span {
      color: var(--gold);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 3px;
    }

    .reservation-intro h2 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: clamp(26px, 4vw, 39px);
      font-weight: 500;
      margin: 10px 0;
    }

    .reservation-intro p {
      color: #858585;
      font-size: 13px;
    }

    .reservation-steps {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 25px;
      margin-bottom: 42px;
    }

    .reservation-step {
      display: flex;
      align-items: center;
      gap: 13px;
      opacity: .45;
    }

    .reservation-step.active,
    .reservation-step.completed {
      opacity: 1;
    }

    .reservation-step > span {
      width: 49px;
      height: 49px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: #dedbd4;
      color: var(--navy);
      font-weight: 800;
      flex-shrink: 0;
    }

    .reservation-step.active > span,
    .reservation-step.completed > span {
      background: var(--navy);
      color: var(--gold-light);
    }

    .reservation-step strong,
    .reservation-step small {
      display: block;
    }

    .reservation-step strong {
      font-size: 13px;
    }

    .reservation-step small {
      color: #858585;
      font-size: 11px;
      margin-top: 4px;
    }

    .reservation-step-line {
      width: 100px;
      height: 1px;
      background: #d0c9bd;
    }

    .reservation-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.55fr) minmax(310px, .8fr);
      gap: 32px;
      align-items: start;
    }

    .reservation-form-card,
    .car-summary-card,
    .reservation-confirmation {
      background: #fff;
      border: 1px solid #e9e5dc;
      box-shadow: 0 20px 55px rgba(16,29,50,.075);
    }

    .reservation-form-card {
      padding: 42px;
      border-radius: 3px;
      position: relative;
      overflow: hidden;
    }

    .reservation-form-card::before,
    .car-summary-card::before {
      content: "";
      display: block;
      height: 4px;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(90deg, var(--navy), var(--gold), var(--navy));
    }

    .reservation-section-heading {
      display: flex;
      align-items: center;
      gap: 18px;
      padding-bottom: 30px;
      border-bottom: 1px solid #eeeae2;
      margin-bottom: 32px;
    }

    .section-number {
      width: 53px;
      height: 53px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--navy);
      color: var(--gold-light);
      font-weight: 800;
      flex-shrink: 0;
    }

    .reservation-section-heading h2 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 29px;
      margin: 0 0 7px;
      font-weight: 500;
    }

    .reservation-section-heading p {
      color: #858585;
      font-size: 13px;
      margin: 0;
    }

    .reservation-form,
    .payment-section {
      display: flex;
      flex-direction: column;
      gap: 25px;
    }

    .form-section-title {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--gold);
      margin-top: 8px;
      padding-bottom: 12px;
      border-bottom: 1px solid #eeeae2;
    }

    .form-section-title h3 {
      color: var(--navy);
      font-size: 14px;
      margin: 0;
      font-weight: 800;
    }

    .reservation-fields {
      display: grid;
      grid-template-columns: 1fr;
      gap: 20px;
    }

    .reservation-fields.two-columns {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .reservation-field {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }

    .reservation-field label {
      font-size: 12px;
      font-weight: 800;
    }

    .reservation-field input {
      width: 100%;
      min-height: 53px;
      padding: 13px 16px;
      border: 1px solid #e3e0d8;
      border-radius: 3px;
      background: #faf9f6;
      color: var(--navy);
      font: inherit;
      font-size: 13px;
      outline: none;
      transition: .25s;
    }

    .reservation-field input:focus {
      border-color: var(--gold);
      background: white;
      box-shadow: 0 0 0 4px rgba(200,154,85,.12);
    }

    .reservation-field input::placeholder {
      color: #aaa69e;
    }

    .field-with-icon {
      position: relative;
    }

    .field-with-icon > svg {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--gold);
      pointer-events: none;
    }

    .field-with-icon input {
      padding-left: 45px;
    }

    .reservation-primary-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 13px;
      min-height: 55px;
      padding: 15px 25px;
      border: 1px solid var(--navy);
      border-radius: 2px;
      background: var(--navy);
      color: white;
      text-decoration: none;
      font: inherit;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      transition: .3s;
    }

    .reservation-primary-btn:hover {
      background: var(--gold);
      border-color: var(--gold);
      transform: translateY(-2px);
    }

    .reservation-primary-btn:disabled {
      opacity: .6;
      cursor: not-allowed;
      transform: none;
    }

    .reservation-submit {
      width: 100%;
      margin-top: 12px;
    }

    .reservation-connected,
    .reservation-payment-note {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 18px;
      background: #f5f2eb;
      border-left: 3px solid var(--gold);
      color: var(--navy);
    }

    .reservation-connected svg,
    .reservation-payment-note svg {
      color: var(--gold);
      flex-shrink: 0;
    }

    .reservation-connected p,
    .reservation-payment-note p {
      font-size: 12px;
      line-height: 1.7;
      margin: 0;
    }

    .reservation-sidebar {
      position: sticky;
      top: 25px;
    }

    .car-summary-card {
      position: relative;
      overflow: hidden;
      border-radius: 3px;
    }

    .summary-image {
      height: 260px;
      position: relative;
      background: #172238;
      overflow: hidden;
    }

    .summary-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .summary-image::after {
      content: "";
      position: absolute;
      inset: 40% 0 0;
      background: linear-gradient(transparent, rgba(8,18,32,.5));
      pointer-events: none;
    }

    .summary-image > span {
      position: absolute;
      z-index: 1;
      top: 18px;
      left: 18px;
      background: var(--gold);
      color: white;
      padding: 9px 14px;
      font-size: 9px;
      font-weight: 800;
    }

    .summary-image-placeholder {
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      color: var(--gold);
    }

    .summary-content {
      padding: 30px;
    }

    .summary-content .reservation-eyebrow {
      font-size: 9px;
      letter-spacing: 2px;
      margin-bottom: 13px;
    }

    .summary-content h3 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 27px;
      margin: 0 0 7px;
      font-weight: 500;
    }

    .summary-content > p {
      color: #898989;
      font-size: 12px;
      margin: 0;
    }

    .summary-divider {
      height: 1px;
      background: #eeeae2;
      margin: 23px 0;
    }

    .summary-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin: 17px 0;
      font-size: 12px;
    }

    .summary-line span {
      color: #858585;
    }

    .summary-line strong {
      text-align: end;
    }

    .summary-total {
      border-top: 1px solid #eeeae2;
      padding-top: 21px;
      margin-top: 22px;
    }

    .summary-total strong,
    .summary-deposit strong {
      color: var(--gold);
      font-size: 20px;
    }

    .summary-security {
      display: flex;
      gap: 11px;
      align-items: center;
      padding: 15px;
      margin-top: 23px;
      background: #f5f2eb;
      color: #71634e;
      font-size: 11px;
      line-height: 1.6;
    }

    .summary-security svg {
      flex-shrink: 0;
      color: var(--gold);
    }

    .reservation-back-link {
      display: flex;
      align-items: center;
      gap: 9px;
      color: var(--navy);
      font-size: 12px;
      font-weight: 800;
      text-decoration: none;
      margin-top: 22px;
    }

    .reservation-back-link:hover {
      color: var(--gold);
    }

    .reservation-alert {
      padding: 16px 20px;
      margin-bottom: 22px;
      font-size: 13px;
      border-radius: 2px;
    }

    .reservation-alert.error {
      background: #fff0ed;
      color: #a33a2d;
      border-left: 3px solid #c85b4c;
    }

    .reservation-alert.success {
      background: #edf7ef;
      color: #28633b;
      border-left: 3px solid #4c9662;
    }

    .reservation-loading {
      min-height: 500px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
      color: var(--navy);
      background: #f2f0eb;
    }

    .reservation-spinner {
      animation: reservation-spin 1s linear infinite;
    }

    @keyframes reservation-spin {
      to { transform: rotate(360deg); }
    }

    .reservation-unavailable {
      min-height: 550px;
      display: grid;
      place-items: center;
      padding: 50px 20px;
      background: #f2f0eb;
    }

    .unavailable-card {
      width: min(550px, 100%);
      padding: 55px 35px;
      background: white;
      border-top: 4px solid var(--gold);
      box-shadow: 0 20px 55px rgba(16,29,50,.08);
      text-align: center;
    }

    .unavailable-icon,
    .confirmation-icon {
      width: 82px;
      height: 82px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      margin: 0 auto 25px;
      background: #f5f2eb;
      color: var(--gold);
    }

    .unavailable-card h1,
    .reservation-confirmation h2 {
      font-family: "Playfair Display", Georgia, serif;
      color: var(--navy);
      font-size: 34px;
      font-weight: 500;
      margin: 0 0 15px;
    }

    .unavailable-card p,
    .reservation-confirmation p {
      color: #777;
      font-size: 13px;
      line-height: 1.8;
      margin: 0 auto 28px;
    }

    .payment-amount {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      padding: 25px;
      background: var(--navy);
      color: white;
    }

    .payment-amount span {
      color: #d8dce3;
      font-size: 13px;
    }

    .payment-amount strong {
      color: var(--gold-light);
      font-size: 25px;
    }

    .payment-options {
      display: grid;
      gap: 13px;
    }

    .payment-option {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 21px;
      border: 1px solid #e3e0d8;
      background: #faf9f6;
      cursor: pointer;
      transition: .25s;
    }

    .payment-option:hover,
    .payment-option.selected {
      border-color: var(--gold);
      background: #faf6ed;
    }

    .payment-option input {
      accent-color: var(--gold);
      width: 16px;
      height: 16px;
    }

    .payment-option > svg {
      color: var(--gold);
    }

    .payment-option strong,
    .payment-option small {
      display: block;
    }

    .payment-option strong {
      color: var(--navy);
      font-size: 13px;
    }

    .payment-option small {
      color: #888;
      font-size: 11px;
      margin-top: 5px;
    }

    .reservation-confirmation {
      max-width: 720px;
      margin: 30px auto;
      padding: 65px 35px;
      text-align: center;
      border-top: 4px solid var(--gold);
    }

    .confirmation-icon {
      color: #3b8051;
      background: #edf7ef;
    }

    .confirmation-code {
      width: min(330px, 100%);
      margin: 28px auto;
      padding: 20px;
      background: #f5f2eb;
      border: 1px dashed var(--gold);
    }

    .confirmation-code small,
    .confirmation-code strong {
      display: block;
    }

    .confirmation-code small {
      color: #777;
      font-size: 11px;
      margin-bottom: 9px;
    }

    .confirmation-code strong {
      color: var(--navy);
      font-size: 23px;
      letter-spacing: 3px;
    }

    [dir="rtl"] .reservation-hero,
    [dir="rtl"] .reservation-intro,
    [dir="rtl"] .reservation-section-heading,
    [dir="rtl"] .reservation-field,
    [dir="rtl"] .payment-section {
      text-align: right;
    }

    [dir="rtl"] .field-with-icon > svg {
      left: auto;
      right: 16px;
    }

    [dir="rtl"] .field-with-icon input {
      padding-left: 16px;
      padding-right: 45px;
    }

    [dir="rtl"] .summary-image > span {
      left: auto;
      right: 18px;
    }

    [dir="rtl"] .reservation-connected,
    [dir="rtl"] .reservation-payment-note {
      border-left: 0;
      border-right: 3px solid var(--gold);
    }

    @media (max-width: 950px) {
      .reservation-layout {
        grid-template-columns: 1fr;
      }

      .reservation-sidebar {
        position: static;
      }

      .summary-image {
        height: 320px;
      }
    }

    @media (max-width: 600px) {
      .reservation-hero {
        min-height: 360px;
        padding: 45px 18px;
      }

      .reservation-hero h1 {
        font-size: 42px;
      }

      .reservation-hero p {
        font-size: 13px;
        line-height: 1.7;
      }

      .reservation-main {
        width: 94%;
        margin-top: 35px;
      }

      .reservation-form-card {
        padding: 27px 19px;
      }

      .reservation-fields.two-columns {
        grid-template-columns: 1fr;
      }

      .reservation-section-heading h2 {
        font-size: 23px;
      }

      .reservation-steps {
        gap: 10px;
      }

      .reservation-step {
        gap: 7px;
      }

      .reservation-step > span {
        width: 39px;
        height: 39px;
      }

      .reservation-step small {
        display: none;
      }

      .reservation-step strong {
        font-size: 11px;
      }

      .reservation-step-line {
        width: 25px;
      }

      .summary-image {
        height: 230px;
      }

      .summary-content {
        padding: 23px;
      }

      .reservation-confirmation {
        padding: 45px 20px;
      }
    }
  `;

  // Écran de chargement
  if (loading) {
    return (
      <>
        <style>{styles}</style>

        <div className="reservation-loading" dir={direction}>
          <LoaderCircle className="reservation-spinner" size={42} />
          <p>{tr.loading}</p>
        </div>
      </>
    );
  }

  // Voiture introuvable
  if (erreur && !voiture) {
    return (
      <>
        <style>{styles}</style>

        <section className="reservation-unavailable" dir={direction}>
          <div className="unavailable-card">
            <div className="unavailable-icon">
              <CarFront size={42} />
            </div>

            <span className="reservation-eyebrow">
              {tr.eyebrow}
            </span>

            <h1>{tr.unavailable}</h1>
            <p>{erreur}</p>

            <Link to="/catalogue" className="reservation-primary-btn">
              {tr.backCatalogue}
              <ArrowLeft size={17} />
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>

      <div className="reservation-page" dir={direction}>
        <section className="reservation-hero">
          <div className="reservation-hero-content">
            <span className="reservation-eyebrow">
              {tr.eyebrow}
            </span>

            <h1>{tr.title}</h1>
            <p>{tr.subtitle}</p>

            <div className="reservation-breadcrumb">
              <Link to="/">{tr.home}</Link>
              <span>/</span>
              <Link to="/catalogue">{tr.catalogue}</Link>
              <span>/</span>
              <span>{tr.booking}</span>
            </div>
          </div>
        </section>

        <main className="reservation-main">
          <div className="reservation-intro">
            <span>{tr.exclusive}</span>
            <h2>{tr.estimated}</h2>
            <p>{tr.secure}</p>
          </div>

          <div className="reservation-steps">
            <div className={`reservation-step ${!reservation ? "active" : "completed"}`}>
              <span>
                {reservation ? <CheckCircle2 size={18} /> : "01"}
              </span>

              <div>
                <strong>{tr.booking}</strong>
                <small>{tr.bookingInfo}</small>
              </div>
            </div>

            <div className="reservation-step-line" />

            <div className={`reservation-step ${reservation ? "active" : ""}`}>
              <span>02</span>

              <div>
                <strong>{tr.payment}</strong>
                <small>{tr.paymentInfo}</small>
              </div>
            </div>
          </div>

          {erreur && (
            <div className="reservation-alert error" role="alert">
              {erreur}
            </div>
          )}

          {message && (
            <div className="reservation-alert success" role="status">
              {message}
            </div>
          )}

          {paiementEffectue ? (
            <section className="reservation-confirmation">
              <div className="confirmation-icon">
                <CheckCircle2 size={48} />
              </div>

              <span className="reservation-eyebrow">
                {tr.confirmation}
              </span>

              <h2>{tr.paymentSuccess}</h2>
              <p>{tr.paymentWait}</p>

              {reservation?.reservation?.codeSerie && (
                <div className="confirmation-code">
                  <small>{tr.code}</small>
                  <strong>
                    {reservation.reservation.codeSerie}
                  </strong>
                </div>
              )}

              <Link to="/catalogue" className="reservation-primary-btn">
                {tr.backCatalogue}
                <ArrowRight size={17} />
              </Link>
            </section>
          ) : (
            <div className="reservation-layout">
              <section className="reservation-form-card">
                {!reservation ? (
                  <>
                    <div className="reservation-section-heading">
                      <span className="section-number">01</span>

                      <div>
                        <h2>{tr.formTitle}</h2>
                        <p>{tr.formSubtitle}</p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleReservation}
                      className="reservation-form"
                    >
                      <div className="form-section-title">
                        <CalendarDays size={20} />
                        <h3>{tr.dates}</h3>
                      </div>

                      <div className="reservation-fields two-columns">
                        <div className="reservation-field">
                          <label htmlFor="dateDebut">
                            {tr.start}
                          </label>

                          <input
                            id="dateDebut"
                            type="date"
                            name="dateDebut"
                            min={formatDate(new Date())}
                            value={form.dateDebut}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="reservation-field">
                          <label htmlFor="dateFin">
                            {tr.end}
                          </label>

                          <input
                            id="dateFin"
                            type="date"
                            name="dateFin"
                            min={ajouterUnJour(form.dateDebut)}
                            value={form.dateFin}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-section-title">
                        <MapPin size={20} />
                        <h3>{tr.delivery}</h3>
                      </div>

                      <div className="reservation-fields">
                        <div className="reservation-field">
                          <label htmlFor="villeLivraison">
                            {tr.city}
                          </label>

                          <input
                            id="villeLivraison"
                            type="text"
                            name="villeLivraison"
                            value={form.villeLivraison}
                            onChange={handleChange}
                            placeholder={tr.cityPlaceholder}
                            required
                          />
                        </div>

                        <div className="reservation-field">
                          <label htmlFor="adresseLivraison">
                            {tr.address}
                          </label>

                          <input
                            id="adresseLivraison"
                            type="text"
                            name="adresseLivraison"
                            value={form.adresseLivraison}
                            onChange={handleChange}
                            placeholder={tr.addressPlaceholder}
                            required
                          />
                        </div>

                        <div className="reservation-field">
                          <label htmlFor="dateLivraison">
                            {tr.deliveryDate}
                          </label>

                          <input
                            id="dateLivraison"
                            type="date"
                            name="dateLivraison"
                            min={form.dateDebut}
                            value={form.dateLivraison}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-section-title">
                        <UserRound size={20} />
                        <h3>{tr.contact}</h3>
                      </div>

                      {isAuthenticated ? (
                        <div className="reservation-connected">
                          <ShieldCheck size={20} />
                          <p>{tr.logged}</p>
                        </div>
                      ) : (
                        <div className="reservation-fields two-columns">
                          <div className="reservation-field">
                            <label htmlFor="nom">
                              {tr.lastname}
                            </label>

                            <input
                              id="nom"
                              type="text"
                              name="nom"
                              value={form.nom}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="reservation-field">
                            <label htmlFor="prenom">
                              {tr.firstname}
                            </label>

                            <input
                              id="prenom"
                              type="text"
                              name="prenom"
                              value={form.prenom}
                              onChange={handleChange}
                              required
                            />
                          </div>

                          <div className="reservation-field">
                            <label htmlFor="email">
                              {tr.email}
                            </label>

                            <div className="field-with-icon">
                              <Mail size={17} />

                              <input
                                id="email"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                              />
                            </div>
                          </div>

                          <div className="reservation-field">
                            <label htmlFor="telephone">
                              {tr.phone}
                            </label>

                            <div className="field-with-icon">
                              <Phone size={17} />

                              <input
                                id="telephone"
                                type="tel"
                                name="telephone"
                                value={form.telephone}
                                onChange={handleChange}
                                required
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="reservation-primary-btn reservation-submit"
                        disabled={chargementReservation}
                      >
                        {chargementReservation ? (
                          <>
                            <LoaderCircle
                              className="reservation-spinner"
                              size={18}
                            />
                            {tr.creating}
                          </>
                        ) : (
                          <>
                            {tr.submit}
                            <ArrowRight size={18} />
                          </>
                        )}
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="payment-section">
                    <div className="reservation-section-heading">
                      <span className="section-number">02</span>

                      <div>
                        <h2>{tr.paymentTitle}</h2>
                        <p>{tr.paymentSubtitle}</p>
                      </div>
                    </div>

                    <div className="payment-amount">
                      <span>{tr.deposit}</span>
                      <strong>{formatPrix(montantAcompte)}</strong>
                    </div>

                    <div className="form-section-title">
                      <CreditCard size={20} />
                      <h3>{tr.paymentMode}</h3>
                    </div>

                    <div className="payment-options">
                      <label
                        className={`payment-option ${
                          modePaiement === "par carte" ? "selected" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="modePaiement"
                          value="par carte"
                          checked={modePaiement === "par carte"}
                          onChange={(e) =>
                            setModePaiement(e.target.value)
                          }
                        />

                        <CreditCard size={23} />

                        <span>
                          <strong>{tr.card}</strong>
                          <small>{tr.cardDesc}</small>
                        </span>
                      </label>

                      <label
                        className={`payment-option ${
                          modePaiement === "par especes" ? "selected" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="modePaiement"
                          value="par especes"
                          checked={modePaiement === "par especes"}
                          onChange={(e) =>
                            setModePaiement(e.target.value)
                          }
                        />

                        <Banknote size={23} />

                        <span>
                          <strong>{tr.cash}</strong>
                          <small>{tr.cashDesc}</small>
                        </span>
                      </label>
                    </div>

                    <div className="reservation-payment-note">
                      <ShieldCheck size={19} />
                      <p>{tr.paymentNote}</p>
                    </div>

                    <button
                      type="button"
                      className="reservation-primary-btn reservation-submit"
                      onClick={handlePaiement}
                      disabled={chargementPaiement}
                    >
                      {chargementPaiement ? (
                        <>
                          <LoaderCircle
                            className="reservation-spinner"
                            size={18}
                          />
                          {tr.processing}
                        </>
                      ) : (
                        <>
                          {tr.confirmPayment}
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>

              <aside className="reservation-sidebar">
                <div className="car-summary-card">
                  <div className="summary-image">
                    {getImage() ? (
                      <img
                        src={getImage()}
                        alt={`${voiture.marque || ""} ${voiture.modele || ""}`}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="summary-image-placeholder">
                        <CarFront size={55} />
                      </div>
                    )}

                    <span>{tr.selectedCar}</span>
                  </div>

                  <div className="summary-content">
                    <span className="reservation-eyebrow">
                      {tr.selection}
                    </span>

                    <h3>
                      {voiture.marque} {voiture.modele}
                    </h3>

                    <p>
                      {voiture.CategorieVoiture?.nom || tr.category}
                    </p>

                    <div className="summary-divider" />

                    <div className="summary-line">
                      <span>{tr.perDay}</span>
                      <strong>{formatPrix(prixJournalier)}</strong>
                    </div>

                    <div className="summary-line">
                      <span>{tr.duration}</span>
                      <strong>
                        {nombreJours()} {tr.days}
                      </strong>
                    </div>

                    <div className="summary-line summary-total">
                      <span>{tr.total}</span>
                      <strong>{formatPrix(prixTotal)}</strong>
                    </div>

                    {reservation && (
                      <div className="summary-line summary-deposit">
                        <span>{tr.deposit}</span>
                        <strong>{formatPrix(montantAcompte)}</strong>
                      </div>
                    )}

                    <div className="summary-security">
                      <ShieldCheck size={19} />
                      <span>{tr.trust}</span>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/voitures/${id}`}
                  className="reservation-back-link"
                >
                  <ArrowLeft size={16} />
                  {tr.backDetails}
                </Link>
              </aside>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

export default Reservation;
