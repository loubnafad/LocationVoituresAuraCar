import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, Gem, Mountain, Crown, MapPin, ShieldCheck, UserCheck, CreditCard } from "lucide-react";
import api from "../services/api";
import { useLang } from "../context/LanguageContext";
import BoutonsReserver from "../components/BoutonsReserver";

const STORAGE = import.meta.env.VITE_STORAGE_URL;

const CATEGORIES = [
  { cle: "Ville", Icone: Building2 },
  { cle: "Mariage", Icone: Gem },
  { cle: "Montagne", Icone: Mountain },
  { cle: "VIP", Icone: Crown },
];

const SERVICES = [
  { n: 1, Icone: MapPin },
  { n: 2, Icone: ShieldCheck },
  { n: 3, Icone: UserCheck },
  { n: 4, Icone: CreditCard },
];

const bouton = "inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition";
const cadreIcone = "inline-flex rounded-xl border border-neon/30 bg-neon/10 text-neon";

export default function Accueil() {
  const { t } = useLang();
  const [voitures, setVoitures] = useState([]);

  useEffect(() => {
    api.get("/voitures")
      .then((res) => setVoitures(res.data.slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <>
      {/* ---------- Hero : texte aligné sur le côté, photo à droite ---------- */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-slate-800 to-ink">
        <div className="absolute inset-0 -z-10 bg-[url('/images/hero.jpg')] bg-cover bg-[position:65%_50%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 via-ink/50 to-transparent rtl:bg-linear-to-l" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-ink to-transparent" />

        <div className="mx-auto flex min-h-[78vh] max-w-6xl items-center px-4 py-20">
          <div className="max-w-xl text-start">
            <span className="inline-block rounded-full border border-neon/40 bg-neon/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-neon">
              {t("hero_chip")}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
              {t("hero_title_1")}
              <span className="block text-neon">{t("hero_title_2")}</span>
            </h1>
            <p className="mt-5 max-w-md text-base text-silver/80 md:text-lg">{t("hero_text")}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/catalogue" className={`${bouton} bg-neon text-ink hover:bg-cyan-300`}>
                {t("hero_book")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link to="/catalogue" className={`${bouton} border border-neon/70 text-neon hover:bg-neon hover:text-ink`}>
                {t("hero_explore")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Catégories ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-8 text-center text-2xl font-bold">{t("cat_title")}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {CATEGORIES.map(({ cle, Icone }) => (
            <Link key={cle} to={`/catalogue?categorie=${cle}`}
              className="rounded-2xl border border-edge bg-panel py-8 text-center transition hover:border-neon hover:shadow-[0_0_22px_rgba(34,211,238,0.25)]">
              <span className={`${cadreIcone} p-3`}><Icone className="h-8 w-8" strokeWidth={1.5} /></span>
              <p className="mt-3 text-sm font-semibold">{t(`cat_${cle}`)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Voitures à la une ---------- */}
      {voitures.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold">{t("feat_title")}</h2>
            <Link to="/catalogue" className="inline-flex items-center gap-1 text-sm text-neon hover:underline">
              {t("feat_all")} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {voitures.map((v) => {
              const img = v.images?.find((i) => i.est_principale) || v.images?.[0];
              return (
                <div key={v.id} className="overflow-hidden rounded-2xl border border-edge bg-linear-to-b from-[#2a2d33] to-panel transition hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(34,211,238,0.2)]">
                  <Link to={`/voitures/${v.id}`}>
                    {img ? (
                      <img src={`${STORAGE}/${img.chemin}`} alt={`${v.marque} ${v.modele}`} className="h-40 w-full object-cover" />
                    ) : (
                      <div className="flex h-40 items-center justify-center bg-edge text-mute">{t("feat_noimg")}</div>
                    )}
                  </Link>
                  <div className="p-4">
                    <Link to={`/voitures/${v.id}`} className="font-semibold transition hover:text-neon">{v.marque} {v.modele}</Link>
                    <p className="mt-1 text-lg font-bold text-neon">
                      {Number(v.prixParJour)} {t("mad")} <span className="text-xs font-normal text-mute">{t("per_day")}</span>
                    </p>
                    <BoutonsReserver voiture={v} className="mt-3" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------- Bandeau ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="rounded-2xl border border-neon/30 bg-panel px-6 py-10 text-center shadow-[0_0_30px_rgba(34,211,238,0.12)]">
          <h2 className="text-2xl font-bold md:text-3xl">
            {t("banner_1")} <span className="text-neon">{t("banner_2")}</span>
          </h2>
        </div>
      </section>

      {/* ---------- À propos ---------- */}
      <section id="apropos" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-14">
        <h2 className="mb-4 text-2xl font-bold">{t("about_title")}</h2>
        <p className="max-w-3xl text-mute">{t("about_text")}</p>
      </section>

      {/* ---------- Services ---------- */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-20">
        <h2 className="mb-8 text-2xl font-bold">{t("serv_title")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ n, Icone }) => (
            <div key={n} className="rounded-2xl border border-edge bg-panel p-5">
              <span className={`${cadreIcone} mb-3 p-2.5`}><Icone className="h-6 w-6" strokeWidth={1.5} /></span>
              <p className="font-semibold">{t(`serv_${n}_t`)}</p>
              <p className="mt-1 text-sm text-mute">{t(`serv_${n}_x`)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}