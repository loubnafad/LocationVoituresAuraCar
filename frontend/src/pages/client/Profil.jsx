
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Hash,
  CarFront,
} from "lucide-react";

const TRADUCTIONS = {
  fr: {
    title: "Mon profil",
    subtitle: "Consultez les informations de votre compte AuraCar.",
    personal: "Informations personnelles",
    firstname: "Prénom",
    lastname: "Nom",
    email: "Adresse e-mail",
    account: "Informations du compte",
    id: "Identifiant du compte",
    role: "Type de compte",
    client: "Client",
    welcome: "Bienvenue chez AuraCar !",
    description: "Retrouvez ici les informations de votre compte personnel.",
    noEmail: "E-mail non renseigné",
  },
  en: {
    title: "My profile",
    subtitle: "View your AuraCar account information.",
    personal: "Personal information",
    firstname: "First name",
    lastname: "Last name",
    email: "Email address",
    account: "Account information",
    id: "Account ID",
    role: "Account type",
    client: "Client",
    welcome: "Welcome to AuraCar!",
    description: "Your personal account information is displayed here.",
    noEmail: "Email not provided",
  },
  ar: {
    title: "ملفي الشخصي",
    subtitle: "اطلع على معلومات حسابك في AuraCar.",
    personal: "المعلومات الشخصية",
    firstname: "الاسم الشخصي",
    lastname: "النسب",
    email: "البريد الإلكتروني",
    account: "معلومات الحساب",
    id: "رقم الحساب",
    role: "نوع الحساب",
    client: "زبون",
    welcome: "مرحبا بك في AuraCar!",
    description: "يمكنك الاطلاع على معلومات حسابك الشخصي هنا.",
    noEmail: "البريد الإلكتروني غير متوفر",
  },
};

export default function Profil() {
  const { user } = useAuth();
  const { lang } = useLang();

  const t = TRADUCTIONS[lang] || TRADUCTIONS.fr;

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-500">Veuillez vous connecter.</p>
      </div>
    );
  }

  const informations = [
    {
      icon: UserRound,
      label: t.firstname,
      value: user.prenom || "—",
    },
    {
      icon: UserRound,
      label: t.lastname,
      value: user.nom || "—",
    },
    {
      icon: Mail,
      label: t.email,
      value: user.email || t.noEmail,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-4 py-10 md:px-8">
      <div className="max-w-5xl mx-auto">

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

        {/* Carte de bienvenue */}
        <div className="bg-[#172b4d] rounded-2xl p-7 md:p-9 mb-8 text-white shadow-md">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-[#b08b50] flex items-center justify-center">
              <UserRound size={32} />
            </div>

            <div>
              <h2 className="text-xl md:text-2xl font-bold">
                {t.welcome}
              </h2>

              <p className="text-blue-100 mt-1">
                {user.prenom} {user.nom}
              </p>
            </div>
          </div>

          <p className="text-blue-100 mt-5">
            {t.description}
          </p>
        </div>

        {/* Informations personnelles */}
        <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-xl font-bold text-[#172b4d] mb-6 flex items-center gap-3">
            <UserRound className="text-[#b08b50]" />
            {t.personal}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {informations.map((info, index) => {
              const Icon = info.icon;

              return (
                <div
                  key={index}
                  className="bg-[#f8f6f1] rounded-xl p-5"
                >
                  <div className="flex items-center gap-2 text-gray-500 mb-3">
                    <Icon size={18} />
                    <span className="text-sm">{info.label}</span>
                  </div>

                  <p className="font-semibold text-[#172b4d] break-words">
                    {info.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Informations du compte */}
        <section className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-[#172b4d] mb-6 flex items-center gap-3">
            <ShieldCheck className="text-[#b08b50]" />
            {t.account}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="bg-[#f8f6f1] rounded-xl p-5">
              <div className="flex items-center gap-2 text-gray-500 mb-3">
                <Hash size={18} />
                <span className="text-sm">{t.id}</span>
              </div>

              <p className="font-semibold text-[#172b4d]">
                #{user.id}
              </p>
            </div>

            <div className="bg-[#f8f6f1] rounded-xl p-5">
              <div className="flex items-center gap-2 text-gray-500 mb-3">
                <CarFront size={18} />
                <span className="text-sm">{t.role}</span>
              </div>

              <p className="font-semibold text-[#172b4d]">
                {user.role === "client" ? t.client : user.role}
              </p>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}
