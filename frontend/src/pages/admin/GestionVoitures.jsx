import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const STORAGE = import.meta.env.VITE_STORAGE_URL;
const PAR_PAGE = 8;

// Valeurs exactement identiques à celles de la base de données
const CATEGORIES = ["Ville", "Mariage", "Montagne", "VIP"];
const STATUTS = ["Disponible", "Reservee", "En_Location", "En_Maintenance", "Indisponible"];
const CARBURANTS = ["Essence", "Diesel", "Hybride", "Electrique"];
const BOITES = ["Manuelle", "Automatique"];

const VIDE = {
  marque: "", modele: "", immatriculation: "", prixParJour: "", nbPlaces: "",
  CategorieVoiture: "Ville", StatutVoiture: "Disponible", carburant: "", boiteVitesse: "", description: "",
};

const BADGE = {
  Disponible: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  Reservee: "border-yellow-400/30 bg-yellow-400/10 text-yellow-300",
  En_Location: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  En_Maintenance: "border-red-400/30 bg-red-400/10 text-red-300",
  Indisponible: "border-white/15 bg-white/5 text-mute",
};

// Barre de défilement du formulaire, uniquement avec des classes Tailwind
const SCROLL =
  "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neon/30 [&::-webkit-scrollbar-thumb:hover]:bg-neon/60 " +
  "supports-[-moz-appearance:none]:[scrollbar-width:thin] supports-[-moz-appearance:none]:[scrollbar-color:rgba(34,211,238,0.35)_transparent]";

const INPUT = "w-full rounded-xl border bg-ink px-4 py-2.5 text-silver outline-none transition focus:border-neon";

const Etoile = () => <span className="text-neon"> *</span>;

// Définis en dehors du composant pour ne pas perdre le focus à chaque frappe
function Champ({ label, name, form, onChange, erreurs, type = "text", ...rest }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-silver/90">{label}<Etoile /></span>
      <input type={type} name={name} value={form[name]} onChange={onChange} required {...rest}
        className={`${INPUT} ${erreurs[name] ? "border-red-400" : "border-edge"}`} />
      {erreurs[name] && <span className="mt-1 block text-xs text-red-300">{erreurs[name][0]}</span>}
    </label>
  );
}

function Liste({ label, name, options, prefixe, form, onChange, erreurs }) {
  const { t } = useLang();
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-silver/90">{label}<Etoile /></span>
      <select name={name} value={form[name]} onChange={onChange} required
        className={`${INPUT} ${erreurs[name] ? "border-red-400" : "border-edge"}`}>
        <option value="">{t("v_choose")}</option>
        {options.map((o) => <option key={o} value={o}>{t(`${prefixe}${o}`)}</option>)}
      </select>
      {erreurs[name] && <span className="mt-1 block text-xs text-red-300">{erreurs[name][0]}</span>}
    </label>
  );
}

// Petite photo avec l'étoile (photo principale) et la corbeille
function Vignette({ src, principale, onPrincipale, onSupprimer, t }) {
  return (
    <div className="relative">
      <img src={src} alt="" className={`h-16 w-24 rounded-lg object-cover ${principale ? "ring-2 ring-neon" : "opacity-80"}`} />
      <div className="absolute inset-x-1 bottom-1 flex justify-between">
        <button type="button" onClick={onPrincipale} title={t("v_make_main")} aria-label={t("v_make_main")}
          className="rounded-full bg-ink/80 p-1 text-neon"><Star className={`h-3 w-3 ${principale ? "fill-neon" : ""}`} /></button>
        <button type="button" onClick={onSupprimer} title={t("v_del_img")} aria-label={t("v_del_img")}
          className="rounded-full bg-ink/80 p-1 text-red-300"><Trash2 className="h-3 w-3" /></button>
      </div>
    </div>
  );
}

export default function GestionVoitures() {
  const { t } = useLang();
  const [voitures, setVoitures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("");
  const [page, setPage] = useState(1);

  const [ouvert, setOuvert] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(VIDE);
  const [fichiers, setFichiers] = useState([]);
  const [principaleNouvelle, setPrincipaleNouvelle] = useState(0);   // position de la photo principale parmi les nouvelles (null = une photo déjà enregistrée)
  const [erreurPhoto, setErreurPhoto] = useState(false);
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);

  // Échap ferme la fenêtre d'ajout / modification
  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("keydown", fermer);
    return () => document.removeEventListener("keydown", fermer);
  }, [ouvert]);

  const charger = () =>
    api.get("/admin/voitures")
      .then((res) => setVoitures(res.data))
      .catch(() => setErreur(t("v_err_load")))
      .finally(() => setChargement(false));

  useEffect(() => { charger(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Recherche, filtre par statut et pagination (côté navigateur)
  const filtrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return voitures.filter((v) =>
      (!statut || v.StatutVoiture === statut) &&
      (!q || `${v.marque} ${v.modele} ${v.immatriculation}`.toLowerCase().includes(q)));
  }, [voitures, recherche, statut]);
  const totalPages = Math.max(1, Math.ceil(filtrees.length / PAR_PAGE));
  const affichees = filtrees.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);

  const enEdition = voitures.find((v) => v.id === editId);
  const existantes = enEdition?.images || [];

  // Aperçus des photos choisies (adresses temporaires libérées à la fermeture)
  const apercus = useMemo(() => fichiers.map((f) => URL.createObjectURL(f)), [fichiers]);
  useEffect(() => () => apercus.forEach((u) => URL.revokeObjectURL(u)), [apercus]);

  const ajouterFichiers = (e) => {
    const choisis = Array.from(e.target.files);
    e.target.value = "";               // permet de rechoisir le même fichier
    setErreurPhoto(false);
    setFichiers((prev) => [...prev, ...choisis].slice(0, Math.max(0, 8 - existantes.length)));
  };
  const retirerFichier = (i) => {
    setFichiers((prev) => prev.filter((_, k) => k !== i));
    setPrincipaleNouvelle((p) => (p === null ? null : p === i ? (existantes.length ? null : 0) : p > i ? p - 1 : p));
  };
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const maj = (v) => setVoitures((l) => l.map((x) => (x.id === v.id ? v : x)));

  const ouvrirAjout = () => { setForm(VIDE); setFichiers([]); setPrincipaleNouvelle(0); setErreurPhoto(false); setErreurs({}); setEditId(null); setErreur(""); setOuvert(true); };
  const ouvrirModif = (v) => {
    const f = { ...VIDE };
    Object.keys(VIDE).forEach((k) => { f[k] = v[k] ?? ""; });
    setForm(f); setFichiers([]); setPrincipaleNouvelle(v.images?.length ? null : 0); setErreurPhoto(false); setErreurs({}); setEditId(v.id); setErreur(""); setOuvert(true);
  };

  const enregistrer = async (e) => {
    e.preventDefault();
    if (existantes.length + fichiers.length === 0) { setErreurPhoto(true); return; }   // au moins une photo
    setEnvoi(true);
    setErreurs({});
    const fd = new FormData();
    Object.keys(VIDE).forEach((k) => fd.append(k, form[k] ?? ""));
    fichiers.forEach((f) => fd.append("images[]", f));
    if (fichiers.length && principaleNouvelle !== null) fd.append("principale_index", principaleNouvelle);
    if (editId) fd.append("_method", "PUT");   // les fichiers passent en POST, Laravel lit _method

    try {
      await api.post(editId ? `/admin/voitures/${editId}` : "/admin/voitures", fd);
      setOuvert(false);
      charger();
    } catch (err) {
      setErreurs(err.response?.data?.errors || {});
      setErreur(t("v_err_save"));
    } finally {
      setEnvoi(false);
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm(t("v_confirm"))) return;
    try {
      await api.delete(`/admin/voitures/${id}`);
      setVoitures((l) => l.filter((v) => v.id !== id));
      setErreur("");
    } catch {
      setErreur(t("v_del_err"));
    }
  };

  const actionImage = async (requete) => {
    try { const { data } = await requete(); maj(data); } catch { setErreur(t("v_err_save")); }
  };

  const url = (img) => `${STORAGE}/${img.chemin}`;

  return (
    <div className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t("adm_voitures")}</h1>
        <button onClick={ouvrirAjout}
          className="inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cyan-300">
          <Plus className="h-4 w-4" /> {t("v_add")}
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input value={recherche} onChange={(e) => { setRecherche(e.target.value); setPage(1); }}
          placeholder={t("v_search")} className={`${INPUT} w-72 border-edge`} />
        <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }} className={`${INPUT} w-auto border-edge`}>
          <option value="">{t("v_all_status")}</option>
          {STATUTS.map((s) => <option key={s} value={s}>{t(`sv_${s}`)}</option>)}
        </select>
      </div>

      {erreur && !ouvert && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{erreur}</p>}

      <div className="overflow-x-auto rounded-2xl border border-edge bg-panel">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 text-mute">
            <tr>
              {["v_photo", "res_car", "v_category", "v_price", "res_status"].map((k) => (
                <th key={k} className="px-4 py-3 text-start font-semibold">{t(k)}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {chargement && <tr><td colSpan="6" className="p-6 text-center text-mute">{t("res_loading")}</td></tr>}
            {!chargement && affichees.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-mute">{t("v_none")}</td></tr>}
            {affichees.map((v) => {
              const img = v.images?.find((i) => i.est_principale) || v.images?.[0];
              return (
                <tr key={v.id} className="border-t border-edge transition hover:bg-white/5">
                  <td className="px-4 py-2">
                    {img ? <img src={url(img)} alt="" className="h-14 w-20 rounded-lg object-cover" /> : <div className="h-14 w-20 rounded-lg bg-edge" />}
                  </td>
                  <td className="px-4 py-2">
                    <p className="font-medium">{v.marque} {v.modele}</p>
                    <p dir="ltr" className="text-start text-xs text-mute">{v.immatriculation}</p>
                  </td>
                  <td className="px-4 py-2 text-mute">{t(`cat_${v.CategorieVoiture}`)}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-semibold text-neon">{Number(v.prixParJour)} {t("mad")}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded-full border px-3 py-1 text-xs ${BADGE[v.StatutVoiture]}`}>{t(`sv_${v.StatutVoiture}`)}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-end">
                    <button onClick={() => ouvrirModif(v)} title={t("v_edit")} aria-label={t("v_edit")}
                      className="rounded-lg p-2 text-neon transition hover:bg-neon/10"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => supprimer(v.id)} title={t("res_delete")} aria-label={t("res_delete")}
                      className="rounded-lg p-2 text-red-300 transition hover:bg-red-400/10"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-center gap-4 text-sm text-mute">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}
          className="rounded-full border border-edge px-4 py-1.5 transition hover:border-neon hover:text-neon disabled:opacity-40">{t("v_prev")}</button>
        <span>{t("v_page")} <span className="font-semibold text-neon">{page}</span> / {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
          className="rounded-full border border-edge px-4 py-1.5 transition hover:border-neon hover:text-neon disabled:opacity-40">{t("v_next")}</button>
      </div>

      {/* ---------- Fenêtre d'ajout / modification ---------- */}
      {ouvert && (
        <div onMouseDown={(e) => e.target === e.currentTarget && setOuvert(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={enregistrer} className={`${SCROLL} max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-edge bg-panel p-6 shadow-2xl`}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold">{editId ? t("v_edit") : t("v_new")}</h2>
              <button type="button" onClick={() => setOuvert(false)} aria-label={t("v_close")} title={t("v_close")}
                className="rounded-full border border-edge p-2 text-mute transition hover:border-neon hover:text-neon">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Champ label={t("v_brand")} name="marque" required form={form} onChange={change} erreurs={erreurs} />
              <Champ label={t("v_model")} name="modele" required form={form} onChange={change} erreurs={erreurs} />
              <Champ label={t("v_plate")} name="immatriculation" required dir="ltr" form={form} onChange={change} erreurs={erreurs} />
              <Champ label={t("v_price")} name="prixParJour" type="number" step="0.01" min="0" required form={form} onChange={change} erreurs={erreurs} />
              <Liste label={t("v_category")} name="CategorieVoiture" options={CATEGORIES} prefixe="cat_" form={form} onChange={change} erreurs={erreurs} />
              <Liste label={t("res_status")} name="StatutVoiture" options={STATUTS} prefixe="sv_" form={form} onChange={change} erreurs={erreurs} />
              <Champ label={t("v_seats")} name="nbPlaces" type="number" min="1" form={form} onChange={change} erreurs={erreurs} />
              <Liste label={t("v_fuel")} name="carburant" options={CARBURANTS} prefixe="fu_" vide form={form} onChange={change} erreurs={erreurs} />
              <Liste label={t("v_gearbox")} name="boiteVitesse" options={BOITES} prefixe="bv_" vide form={form} onChange={change} erreurs={erreurs} />
            </div>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-silver/90">{t("v_desc")}<Etoile /></span>
              <textarea name="description" value={form.description} onChange={change} rows="3" required
                className={`${INPUT} border-edge`} />
            </label>

            <div>
              <p className="mb-2 text-sm font-medium text-silver/90">{t("v_images")}<Etoile /></p>

              {(existantes.length > 0 || fichiers.length > 0) && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {existantes.map((img) => (
                    <Vignette key={`e${img.id}`} src={url(img)} t={t}
                      principale={img.est_principale && principaleNouvelle === null}
                      onPrincipale={() => { setPrincipaleNouvelle(null); actionImage(() => api.put(`/admin/voitures/${editId}/images/${img.id}/principale`)); }}
                      onSupprimer={() => actionImage(() => api.delete(`/admin/voitures/${editId}/images/${img.id}`))} />
                  ))}
                  {fichiers.map((f, i) => (
                    <Vignette key={`n${i}-${f.name}`} src={apercus[i]} t={t}
                      principale={principaleNouvelle === i}
                      onPrincipale={() => setPrincipaleNouvelle(i)}
                      onSupprimer={() => retirerFichier(i)} />
                  ))}
                </div>
              )}
              {(existantes.length > 0 || fichiers.length > 0) && <p className="mb-2 text-xs text-mute">{t("v_hint_main")}</p>}

              <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={ajouterFichiers}
                className="w-full text-sm text-mute file:me-3 file:rounded-full file:border-0 file:bg-neon file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink" />
              <span className="mt-1 block text-xs text-mute">{t("v_add_images")}</span>
              {(erreurPhoto || Object.keys(erreurs).some((k) => k.startsWith("images"))) && (
                <span className="mt-1 block text-xs text-red-300">{t("v_err_photo")}</span>
              )}
            </div>

            {erreur && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{erreur}</p>}

            <div className="flex justify-end gap-3 pt-2">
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