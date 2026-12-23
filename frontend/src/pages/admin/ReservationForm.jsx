import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../services/api";
import { useLang } from "../../context/LanguageContext";

const INPUT =
  "w-full rounded-xl border border-edge bg-ink px-4 py-2.5 text-silver outline-none transition focus:border-neon";

// Défini en dehors du composant pour ne pas perdre le focus à chaque frappe
function Champ({ label, name, form, onChange, type = "text", required = true, dir, ...rest }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-silver/90">{label}</span>
      <input type={type} name={name} value={form[name]} onChange={onChange} required={required} dir={dir} className={INPUT} {...rest} />
    </label>
  );
}

const aujourdhui = () => new Date().toLocaleDateString("en-CA");   // AAAA-MM-JJ

const VIDE = { nom: "", prenom: "", telephone: "", email: "", date_debut: "", date_fin: "", id_voiture: "" };

export default function ReservationForm() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [form, setForm] = useState(VIDE);
  const [voitures, setVoitures] = useState([]);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const datesOk = form.date_debut && form.date_fin && form.date_fin > form.date_debut;

  // Seules les voitures libres sur la période choisie sont proposées
  useEffect(() => {
    if (!datesOk) { setVoitures([]); return; }
    api.get("/voitures", { params: { date_debut: form.date_debut, date_fin: form.date_fin } })
      .then((res) => {
        setVoitures(res.data);
        setForm((f) => (res.data.some((v) => String(v.id) === f.id_voiture) ? f : { ...f, id_voiture: "" }));
      })
      .catch(() => setVoitures([]));
  }, [form.date_debut, form.date_fin, datesOk]);

  const choisie = voitures.find((v) => String(v.id) === form.id_voiture);
  const jours = datesOk ? Math.round((new Date(form.date_fin) - new Date(form.date_debut)) / 86400000) : 0;

  const envoyer = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    try {
      await api.post("/admin/reservations", { ...form, email: form.email || null });
      navigate("/admin/reservations");
    } catch (err) {
      setErreur(err.response?.data?.code === "indisponible" ? t("f_taken") : t("f_err"));
      setEnvoi(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6 p-6">
      <Link to="/admin/reservations" className="inline-flex items-center gap-2 text-sm text-mute transition hover:text-neon">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t("f_back")}
      </Link>
      <h1 className="text-3xl font-bold">{t("f_title")}</h1>

      <form onSubmit={envoyer} className="space-y-5 rounded-2xl border border-edge bg-panel p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label={t("f_prenom")} name="prenom" form={form} onChange={change} />
          <Champ label={t("f_nom")} name="nom" form={form} onChange={change} />
          <Champ label={t("f_tel")} name="telephone" type="tel" dir="ltr" form={form} onChange={change} />
          <Champ label={t("f_email")} name="email" type="email" dir="ltr" required={false} form={form} onChange={change} />
          <Champ label={t("f_start")} name="date_debut" type="date" form={form} onChange={change} min={aujourdhui()} />
          <Champ label={t("f_end")} name="date_fin" type="date" form={form} onChange={change} min={form.date_debut || aujourdhui()} />
        </div>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-silver/90">{t("res_car")}</span>
          <select name="id_voiture" value={form.id_voiture} onChange={change} required disabled={!datesOk} className={INPUT}>
            <option value="">
              {!datesOk ? t("f_dates_first") : voitures.length ? t("f_choose") : t("f_no_car")}
            </option>
            {voitures.map((v) => (
              <option key={v.id} value={v.id}>{v.marque} {v.modele} - {Number(v.prixParJour)} {t("mad")}</option>
            ))}
          </select>
        </label>

        {choisie && (
          <p className="text-lg">
            {t("f_total")} : <span className="font-bold text-neon">{jours * Number(choisie.prixParJour)} {t("mad")}</span>
          </p>
        )}

        {erreur && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">{erreur}</p>}

        <button type="submit" disabled={envoi}
          className="w-full rounded-full bg-neon py-3 text-sm font-semibold text-ink transition hover:bg-cyan-300 disabled:opacity-60">
          {envoi ? t("f_saving") : t("f_save")}
        </button>
      </form>
    </div>
  );
}