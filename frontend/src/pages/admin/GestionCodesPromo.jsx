import { useEffect, useState } from "react";
import { Check, Copy, Plus, Power, Shuffle, Trash2, X } from "lucide-react";
import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const INPUT = "w-full rounded-xl border bg-ink px-4 py-2.5 text-silver outline-none transition focus:border-neon";
const BADGE = {
  actif: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  inactif: "border-white/15 bg-white/5 text-mute",
  expire: "border-red-400/30 bg-red-400/10 text-red-300",
};

// Code aléatoire du type AURA-K7X2QP (sans caractères qui se ressemblent : 0/O, 1/I)
const genererCode = () => {
  const lettres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const hasard = crypto.getRandomValues(new Uint32Array(6));
  return "AURA-" + Array.from(hasard, (n) => lettres[n % lettres.length]).join("");
};

const aujourdhui = () => new Date().toLocaleDateString("en-CA");   // AAAA-MM-JJ

const VIDE = () => ({ codePromo: genererCode(), reduction: "", dateExpiration: "", id_client: "" });

export default function GestionCodesPromo() {
  const { t } = useLang();
  const [codes, setCodes] = useState([]);
  const [clients, setClients] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [copie, setCopie] = useState("");

  const [ouvert, setOuvert] = useState(false);
  const [form, setForm] = useState(VIDE());
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);

  const charger = () =>
    api.get("/admin/codes-promo")
      .then((res) => setCodes(res.data.map((c) => ({ ...c, actif: Boolean(Number(c.actif)) }))))
      .catch(() => setErreur(t("pc_err_load")))
      .finally(() => setChargement(false));

  useEffect(() => {
    charger();
    api.get("/admin/codes-promo/clients").then((res) => setClients(res.data)).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Échap ferme la fenêtre
  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("keydown", fermer);
    return () => document.removeEventListener("keydown", fermer);
  }, [ouvert]);

  const statut = (c) => (c.dateExpiration < aujourdhui() ? "expire" : c.actif ? "actif" : "inactif");
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const ouvrir = () => { setForm(VIDE()); setErreurs({}); setErreur(""); setOuvert(true); };

  const creer = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setErreurs({});
    try {
      await api.post("/admin/codes-promo", { ...form, id_client: form.id_client || null });
      setOuvert(false);
      charger();
    } catch (err) {
      setErreurs(err.response?.data?.errors || {});
      setErreur(t("pc_err_save"));
    } finally {
      setEnvoi(false);
    }
  };

  const basculer = async (c) => {
    try {
      await api.put(`/admin/codes-promo/${encodeURIComponent(c.codePromo)}`, { actif: !c.actif });
      setCodes((l) => l.map((x) => (x.codePromo === c.codePromo ? { ...x, actif: !c.actif } : x)));
    } catch {
      setErreur(t("pc_err_load"));
    }
  };

  const supprimer = async (c) => {
    if (!window.confirm(t("pc_confirm"))) return;
    try {
      await api.delete(`/admin/codes-promo/${encodeURIComponent(c.codePromo)}`);
      setCodes((l) => l.filter((x) => x.codePromo !== c.codePromo));
      setErreur("");
    } catch {
      setErreur(t("pc_del_err"));
    }
  };

  const copier = (code) => {
    navigator.clipboard?.writeText(code);
    setCopie(code);
    setTimeout(() => setCopie(""), 1500);
  };

  return (
    <div className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t("adm_promo")}</h1>
        <button onClick={ouvrir}
          className="inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cyan-300">
          <Plus className="h-4 w-4" /> {t("pc_generate")}
        </button>
      </div>

      {erreur && !ouvert && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{erreur}</p>}

      <div className="overflow-x-auto rounded-2xl border border-edge bg-panel">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 text-mute">
            <tr>
              {["pc_code", "pc_discount", "pc_expiry", "pc_for", "pc_uses", "res_status"].map((k) => (
                <th key={k} className="px-4 py-3 text-start font-semibold">{t(k)}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {chargement && <tr><td colSpan="7" className="p-6 text-center text-mute">{t("res_loading")}</td></tr>}
            {!chargement && codes.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-mute">{t("pc_none")}</td></tr>}
            {codes.map((c) => {
              const s = statut(c);
              return (
                <tr key={c.codePromo} className="border-t border-edge transition hover:bg-white/5">
                  <td className="px-4 py-3">
                    <span dir="ltr" className="inline-flex items-center gap-2 font-mono font-semibold text-neon">
                      {c.codePromo}
                      <button onClick={() => copier(c.codePromo)} title={t("pc_copy")} aria-label={t("pc_copy")} className="text-mute transition hover:text-neon">
                        {copie === c.codePromo ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{Number(c.reduction)} %</td>
                  <td dir="ltr" className="whitespace-nowrap px-4 py-3 text-start text-silver/80">{c.dateExpiration}</td>
                  <td className="px-4 py-3 text-silver/80">{c.id_client ? `${c.client_prenom} ${c.client_nom}` : t("pc_all")}</td>
                  <td className="px-4 py-3 text-mute">{c.utilisations}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full border px-3 py-1 text-xs ${BADGE[s]}`}>
                      {t(s === "actif" ? "pc_active" : s === "inactif" ? "pc_inactive" : "pc_expired")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-end">
                    <button onClick={() => basculer(c)} title={t(c.actif ? "pc_off" : "pc_on")} aria-label={t(c.actif ? "pc_off" : "pc_on")}
                      className={`rounded-lg p-2 transition hover:bg-neon/10 ${c.actif ? "text-neon" : "text-mute"}`}><Power className="h-4 w-4" /></button>
                    <button onClick={() => supprimer(c)} title={t("res_delete")} aria-label={t("res_delete")}
                      className="rounded-lg p-2 text-red-300 transition hover:bg-red-400/10"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ---------- Fenêtre de génération ---------- */}
      {ouvert && (
        <div onMouseDown={(e) => e.target === e.currentTarget && setOuvert(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={creer} className="w-full max-w-md space-y-4 rounded-3xl border border-edge bg-panel p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold">{t("pc_generate")}</h2>
              <button type="button" onClick={() => setOuvert(false)} aria-label={t("v_close")} title={t("v_close")}
                className="rounded-full border border-edge p-2 text-mute transition hover:border-neon hover:text-neon"><X className="h-4 w-4" /></button>
            </div>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-silver/90">{t("pc_code")}<span className="text-neon"> *</span></span>
              <div className="flex gap-2">
                <input name="codePromo" value={form.codePromo} onChange={change} required dir="ltr" maxLength="50"
                  className={`${INPUT} font-mono uppercase ${erreurs.codePromo ? "border-red-400" : "border-edge"}`} />
                <button type="button" onClick={() => setForm({ ...form, codePromo: genererCode() })} title={t("pc_random")} aria-label={t("pc_random")}
                  className="rounded-xl border border-neon/60 px-3 text-neon transition hover:bg-neon hover:text-ink"><Shuffle className="h-4 w-4" /></button>
              </div>
              {erreurs.codePromo && <span className="mt-1 block text-xs text-red-300">{erreurs.codePromo[0]}</span>}
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-silver/90">{t("pc_percent")}<span className="text-neon"> *</span></span>
              <input type="number" name="reduction" value={form.reduction} onChange={change} required min="1" max="100" step="0.5"
                className={`${INPUT} ${erreurs.reduction ? "border-red-400" : "border-edge"}`} />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-silver/90">{t("pc_expiry")}<span className="text-neon"> *</span></span>
              <input type="date" name="dateExpiration" value={form.dateExpiration} onChange={change} required
                min={aujourdhui()}
                className={`${INPUT} ${erreurs.dateExpiration ? "border-red-400" : "border-edge"}`} />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-silver/90">{t("pc_for")}</span>
              <select name="id_client" value={form.id_client} onChange={change} className={`${INPUT} border-edge`}>
                <option value="">{t("pc_all")}</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.prenom} {c.nom} ({c.email})</option>)}
              </select>
            </label>

            {erreur && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{erreur}</p>}

            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={() => setOuvert(false)}
                className="rounded-full border border-edge px-5 py-2.5 text-sm text-silver transition hover:border-neon hover:text-neon">{t("v_cancel")}</button>
              <button disabled={envoi}
                className="rounded-full bg-neon px-6 py-2.5 text-sm font-semibold text-ink transition hover:bg-cyan-300 disabled:opacity-60">
                {envoi ? t("f_saving") : t("v_save")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}