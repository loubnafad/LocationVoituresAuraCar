
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Banknote, Car, Clock, Plus, Route as IconeRoute, UserCheck, Users } from "lucide-react";
import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const LOCALES = { fr: "fr-FR", en: "en-US", ar: "ar-MA" };

const COULEUR_STATUT = {
  Disponible: "bg-emerald-400",
  Reservee: "bg-yellow-400",
  En_Location: "bg-neon",
  En_Maintenance: "bg-red-400",
  Indisponible: "bg-mute",
};

const BADGE = {
  En_Attente: "border-yellow-400/30 bg-yellow-400/10 text-yellow-300",
  Confirmee: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  Refusee: "border-red-400/30 bg-red-400/10 text-red-300",
  Annulee: "border-white/15 bg-white/5 text-mute",
};

function Carte({ Icone, label, valeur, indice, to }) {
  return (
    <Link to={to} className="rounded-2xl border border-edge bg-panel p-5 transition hover:border-neon/50 hover:shadow-[0_0_22px_rgba(34,211,238,0.12)]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-mute">{label}</p>
        <span className="inline-flex rounded-xl border border-neon/30 bg-neon/10 p-2.5 text-neon">
          <Icone className="h-5 w-5" strokeWidth={1.75} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold">{valeur}</p>
      {indice && <p className="mt-1 text-xs text-mute">{indice}</p>}
    </Link>
  );
}

function Barre({ label, valeur, total, couleur }) {
  const pct = total ? Math.round((valeur / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-silver/90">{label}</span>
        <span className="text-mute">{valeur} ({pct}%)</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${couleur}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t, lang } = useLang();
  const [s, setS] = useState(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    api.get("/admin/stats").then((res) => setS(res.data)).catch(() => setErreur(true));
  }, []);

  if (erreur) return <p className="m-6 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{t("dash_err")}</p>;
  if (!s) return <p className="p-6 text-mute">{t("res_loading")}</p>;

  const nombre = (n) => Number(n).toLocaleString(LOCALES[lang]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="mb-2 inline-block rounded-full border border-neon/50 px-4 py-1 text-xs font-semibold text-neon">
            {t("dash_overview")}
          </span>
          <h1 className="text-3xl font-bold">{t("adm_dashboard")}</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/reservations/nouvelle"
            className="inline-flex items-center gap-2 rounded-full border border-neon/70 px-5 py-2.5 text-sm font-semibold text-neon transition hover:bg-neon hover:text-ink">
            <Plus className="h-4 w-4" /> {t("res_add")}
          </Link>
          <Link to="/admin/voitures"
            className="inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cyan-300">
            <Plus className="h-4 w-4" /> {t("v_add")}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Carte Icone={Car} to="/admin/voitures" label={t("dash_total_cars")} valeur={nombre(s.voitures.total)}
          indice={`${s.voitures.Disponible} ${t("sv_Disponible")}`} />
        <Carte Icone={Clock} to="/admin/reservations" label={t("dash_pending")} valeur={nombre(s.reservations_en_attente)} />
        <Carte Icone={Banknote} to="/admin/reservations" label={t("dash_revenue")}
          valeur={`${nombre(s.revenus_mois)} ${t("mad")}`} />
        <Carte Icone={Users} to="/admin/clients" label={t("adm_clients")} valeur={nombre(s.clients)} />
        <Carte Icone={IconeRoute} to="/admin/convoyeurs" label={t("adm_convoyeurs")} valeur={nombre(s.convoyeurs)} />
        <Carte Icone={UserCheck} to="/admin/candidatures" label={t("dash_apps")} valeur={nombre(s.candidatures_en_attente)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-edge bg-panel p-6">
          <h2 className="mb-5 text-xl font-bold">{t("dash_fleet")}</h2>
          <div className="space-y-5">
            {Object.keys(COULEUR_STATUT).map((k) => (
              <Barre key={k} label={t(`sv_${k}`)} valeur={s.voitures[k]} total={s.voitures.total} couleur={COULEUR_STATUT[k]} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-edge bg-panel xl:col-span-2">
          <div className="flex items-center justify-between p-6 pb-4">
            <h2 className="text-xl font-bold">{t("dash_latest")}</h2>
            <Link to="/admin/reservations" className="text-sm text-neon hover:underline">{t("feat_all")}</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-mute">
                <tr>
                  {["res_client", "res_car", "res_period", "res_total", "res_status"].map((k) => (
                    <th key={k} className="px-4 py-3 text-start font-semibold">{t(k)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.dernieres_reservations.length === 0 && (
                  <tr><td colSpan="5" className="p-6 text-center text-mute">{t("res_none")}</td></tr>
                )}
                {s.dernieres_reservations.map((r) => (
                  <tr key={r.id} className="border-t border-edge transition hover:bg-white/5">
                    <td className="px-4 py-3 font-medium">{r.prenom} {r.nom}</td>
                    <td className="px-4 py-3 text-silver/80">{r.marque} {r.modele}</td>
                    <td dir="ltr" className="whitespace-nowrap px-4 py-3 text-start text-mute">{r.dateDebut} → {r.dateFin}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-neon">{nombre(r.montantTotal)} {t("mad")}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-3 py-1 text-xs ${BADGE[r.statutReservation] || ""}`}>
                        {t(`st_${r.statutReservation}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

