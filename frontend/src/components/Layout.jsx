
import { useEffect, useRef, useState } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  Globe,
  LayoutDashboard,
  LogIn,
  LogOut,
  User,
  UserPlus,
  CarFront,
  CreditCard,
  UserRound,
  ClipboardList,
  Wallet
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";

const ESPACES = {
  admin: "/admin",
  client: "/client",
  co_admin: "/co-admin",
  convoyeur: "/convoyeur"
};

const LANGUES = [
  ["fr", "Français"],
  ["en", "English"],
  ["ar", "العربية"]
];

const TRADUCTIONS_CLIENT = {
  fr: {
    dashboard: "Tableau de bord",
    reservations: "Mes réservations",
    payments: "Mes paiements",
    profile: "Mon profil"
  },
  en: {
    dashboard: "Dashboard",
    reservations: "My bookings",
    payments: "My payments",
    profile: "My profile"
  },
  ar: {
    dashboard: "لوحة التحكم",
    reservations: "حجوزاتي",
    payments: "مدفوعاتي",
    profile: "ملفي الشخصي"
  }
};

const LIENS_ADMIN = [
  {
    to: "/admin",
    label: "Tableau de bord",
    icon: LayoutDashboard,
    exact: true
  },
  {
    to: "/admin/voitures",
    label: "Gestion des voitures",
    icon: CarFront
  },
  {
    to: "/admin/reservations",
    label: "Gestion des réservations",
    icon: ClipboardList
  },
  {
    to: "/admin/annulations",
    label: "Gestion des annulations",
    icon: CreditCard
  },
  {
    to: "/admin/paiements",
    label: "Gestion des paiements",
    icon: Wallet
  }
];

const itemMenu =
  "flex w-full items-center gap-3 px-4 py-3 text-sm text-silver transition hover:bg-neon/10 hover:text-neon";

function Menu({ icone, label, children }) {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setOuvert(false);
  }, [pathname]);

  useEffect(() => {
    const fermer = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOuvert(false);
      }
    };

    document.addEventListener("mousedown", fermer);

    return () => {
      document.removeEventListener("mousedown", fermer);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOuvert(!ouvert)}
        aria-label={label}
        aria-expanded={ouvert}
        className="rounded-full border border-white/15 p-2.5 text-white transition hover:border-neon hover:bg-neon/10 hover:text-neon"
      >
        {icone}
      </button>

      {ouvert && (
        <div
          onClick={() => setOuvert(false)}
          className="absolute end-0 mt-2 w-56 overflow-hidden rounded-xl border border-edge bg-panel shadow-xl shadow-black/40"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();

  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  const estEspaceClient =
    user?.role === "client" && pathname.startsWith("/client");

  const estEspaceAdmin =
    user?.role === "admin" && pathname.startsWith("/admin");

  const direction = lang === "ar" ? "rtl" : "ltr";

  const tc = TRADUCTIONS_CLIENT[lang] || TRADUCTIONS_CLIENT.fr;

  const actif = (to, aussi = []) => {
    const [chemin, ancre = ""] = to.split("#");

    if (aussi.some((p) => pathname.startsWith(p))) {
      return true;
    }

    return pathname === chemin && hash === (ancre ? `#${ancre}` : "");
  };

  const LIENS = [
    { to: "/", label: t("nav_home") },
    {
      to: "/catalogue",
      label: t("nav_cars"),
      aussi: ["/catalogue", "/voitures"]
    },
    { to: "/#apropos", label: t("nav_about") },
    { to: "/#services", label: t("nav_services") },
    { to: "/#contact", label: t("nav_contact") }
  ];

  const LIENS_CLIENT = [
    {
      to: "/client",
      label: tc.dashboard,
      icon: LayoutDashboard,
      exact: true
    },
    {
      to: "/client/reservations",
      label: tc.reservations,
      icon: CarFront
    },
    {
      to: "/client/paiements",
      label: tc.payments,
      icon: CreditCard
    },
    {
      to: "/client/profil",
      label: tc.profile,
      icon: UserRound
    }
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2">
          <Link to="/" aria-label="AuraCar">
            <img
              src="/images/logo-auracar.png"
              alt="AuraCar"
              className="h-16 w-auto md:h-20"
            />
          </Link>

          <nav className="order-3 flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-2 md:order-none md:w-auto md:pb-0">
            {LIENS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-semibold transition hover:text-neon ${
                  actif(l.to, l.aussi)
                    ? "text-neon"
                    : "text-white"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Menu
              icone={<Globe className="h-5 w-5" strokeWidth={1.75} />}
              label="Language"
            >
              {LANGUES.map(([code, nom]) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`${itemMenu} ${
                    lang === code ? "text-neon" : ""
                  }`}
                >
                  {nom}
                </button>
              ))}
            </Menu>

            <Menu
              icone={<User className="h-5 w-5" strokeWidth={1.75} />}
              label={t("acc_login")}
            >
              {user ? (
                <>
                  <Link
                    to={ESPACES[user.role] || "/"}
                    className={itemMenu}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {t("acc_space")}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className={itemMenu}
                  >
                    <LogOut className="h-4 w-4" />
                    {t("acc_logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/inscription" className={itemMenu}>
                    <UserPlus className="h-4 w-4" />
                    {t("acc_create")}
                  </Link>

                  <Link to="/connexion" className={itemMenu}>
                    <LogIn className="h-4 w-4" />
                    {t("acc_login")}
                  </Link>
                </>
              )}
            </Menu>
          </div>
        </div>
      </header>

      {estEspaceClient && (
        <nav
          dir={direction}
          className="border-b border-gray-200 bg-white shadow-sm"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-3 md:justify-start">
            {LIENS_CLIENT.map((l) => {
              const Icone = l.icon;

              const estActif = l.exact
                ? pathname === l.to
                : pathname.startsWith(l.to);

              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    estActif
                      ? "bg-[#172b4d] text-white shadow-sm"
                      : "text-gray-600 hover:bg-[#f5efe3] hover:text-[#172b4d]"
                  }`}
                >
                  <Icone size={18} />
                  {l.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {estEspaceAdmin && (
        <nav
          dir={direction}
          className="border-b border-gray-200 bg-white shadow-sm"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-4 py-3 md:justify-start">
            {LIENS_ADMIN.map((l) => {
              const Icone = l.icon;

              const estActif = l.exact
                ? pathname === l.to
                : pathname.startsWith(l.to);

              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    estActif
                      ? "bg-[#172b4d] text-white shadow-sm"
                      : "text-gray-600 hover:bg-[#f5efe3] hover:text-[#172b4d]"
                  }`}
                >
                  <Icone size={18} />
                  {l.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer
        id="contact"
        className="scroll-mt-28 border-t border-edge bg-panel/60"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-mute md:grid-cols-3">
          <div>
            <p className="text-xl font-extrabold text-silver">
              Aura<span className="text-neon">Car</span>
            </p>

            <p className="mt-2">
              {t("foot_tagline")}
            </p>
          </div>

          <div>
            <p className="mb-2 font-semibold text-silver">
              {t("foot_nav")}
            </p>

            <Link to="/" className="block py-0.5 hover:text-neon">
              {t("nav_home")}
            </Link>

            <Link to="/catalogue" className="block py-0.5 hover:text-neon">
              {t("nav_cars")}
            </Link>

            <Link to="/connexion" className="block py-0.5 hover:text-neon">
              {t("acc_login")}
            </Link>
          </div>

          <div>
            <p className="mb-2 font-semibold text-silver">
              {t("foot_contact")}
            </p>

            <p dir="ltr" className="text-start">
              contact@auracar.ma
            </p>

            <p dir="ltr" className="text-start">
              +212 6 00 00 00 00
            </p>
          </div>
        </div>

        <p className="border-t border-edge py-4 text-center text-xs text-mute">
          {t("foot_rights")}
        </p>
      </footer>
    </div>
  );
}
