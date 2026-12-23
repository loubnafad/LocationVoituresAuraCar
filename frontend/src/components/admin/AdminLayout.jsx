import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Car, CalendarCheck, Truck, ClipboardList,
  UserCheck, Route as IconeRoute, Users, ShieldCheck, Ticket, LogOut, Menu, X, Home, Wallet, Undo2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";

// Menu de l'espace admin : pour ajouter une page, ajoutez une ligne ici
// (le titre est la clé  adm_<cle>  dans i18n/translations.js)
const GROUPES = [
  {
    titre: "adm_g_activity",
    liens: [
      { to: "/admin", cle: "dashboard", Icone: LayoutDashboard, end: true },
      { to: "/admin/reservations", cle: "reservations", Icone: CalendarCheck },
      { to: "/admin/paiements", cle: "paiements", Icone: Wallet },
      { to: "/admin/annulations", cle: "annulations", Icone: Undo2 },
      { to: "/admin/livraisons", cle: "livraisons", Icone: Truck },
      { to: "/admin/demandes", cle: "demandes", Icone: ClipboardList },
    ],
  },
  {
    titre: "adm_g_fleet",
    liens: [
      { to: "/admin/voitures", cle: "voitures", Icone: Car },
      { to: "/admin/codes-promo", cle: "promo", Icone: Ticket },
    ],
  },
  {
    titre: "adm_g_users",
    liens: [
      { to: "/admin/candidatures", cle: "candidatures", Icone: UserCheck },
      { to: "/admin/convoyeurs", cle: "convoyeurs", Icone: IconeRoute },
      { to: "/admin/clients", cle: "clients", Icone: Users },
      { to: "/admin/co-admin", cle: "coadmin", Icone: ShieldCheck },
    ],
  },
];

// Barre de défilement du menu, uniquement avec des classes Tailwind
// (webkit : Chrome, Edge, Safari ; la 2e ligne est pour Firefox)
const SCROLL =
  "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neon/30 [&::-webkit-scrollbar-thumb:hover]:bg-neon/60 " +
  "supports-[-moz-appearance:none]:[scrollbar-width:thin] supports-[-moz-appearance:none]:[scrollbar-color:rgba(34,211,238,0.35)_transparent]";

const LANGUES = [["fr", "FR"], ["en", "EN"], ["ar", "ع"]];

export default function AdminLayout() {
  const { logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);


  const handleLogout = async () => {
    await logout();
    navigate("/");
  };


  return (
    <div className="flex min-h-screen bg-ink text-silver">
      {/* ---------- Barre latérale ---------- */}
      <aside
        className={`${SCROLL} fixed inset-y-0 start-0 z-40 flex w-64 flex-col overflow-y-auto border-e border-edge bg-panel transition-transform
          lg:sticky lg:top-0 lg:h-screen
          ${ouvert ? "" : "max-lg:-translate-x-full max-lg:rtl:translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-edge px-4 py-3">
          <Link to="/admin" onClick={() => setOuvert(false)}>
            <img src="/images/logo-auracar.png" alt="AuraCar" className="h-14 w-auto" />
          </Link>
          <button onClick={() => setOuvert(false)} aria-label="Close" className="text-mute lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="px-5 pt-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-neon">{t("adm_space")}</p>

        <nav className="flex-1 space-y-5 px-3 py-4">
          {GROUPES.map((g) => (
            <div key={g.titre}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-mute">{t(g.titre)}</p>
              <div className="space-y-1">
                {g.liens.map(({ to, cle, Icone, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setOuvert(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-neon text-ink shadow-[0_0_16px_rgba(34,211,238,0.3)]"
                          : "text-silver/80 hover:bg-neon/10 hover:text-neon"
                      }`
                    }
                  >
                    <Icone className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
                    {t(`adm_${cle}`)}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-3 border-t border-edge p-4">
          <div className="flex gap-2">
            {LANGUES.map(([code, nom]) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                  lang === code ? "border-neon bg-neon/10 text-neon" : "border-edge text-mute hover:text-silver"
                }`}
              >
                {nom}
              </button>
            ))}
          </div>
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-mute transition hover:text-neon">
            <Home className="h-[18px] w-[18px]" strokeWidth={1.75} /> {t("adm_site")}
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-red-400/40 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
          >
            <LogOut className="h-4 w-4" /> {t("acc_logout")}
          </button>
        </div>
      </aside>

      {ouvert && <div onClick={() => setOuvert(false)} className="fixed inset-0 z-30 bg-black/60 lg:hidden" />}

      {/* ---------- Contenu ---------- */}
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-edge bg-panel px-4 py-3 lg:hidden">
          <button onClick={() => setOuvert(true)} aria-label={t("adm_menu")} className="text-neon">
            <Menu className="h-6 w-6" />
          </button>
          <img src="/images/logo-auracar.png" alt="AuraCar" className="h-10 w-auto" />
          <span className="w-6" />
        </header>
        <Outlet />
      </div>
    </div>
  );
}