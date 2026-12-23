import { useLang } from "../../context/LanguageContext";

// Page provisoire d'une section de l'espace admin.
// Quand une section est développée, remplacez-la dans AppRoutes.jsx par sa vraie page.
export default function SectionAdmin({ cle }) {
  const { t } = useLang();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">{t(`adm_${cle}`)}</h1>
      <p className="mt-2 max-w-2xl text-mute">{t(`adm_${cle}_d`)}</p>
      <div className="mt-8 max-w-2xl rounded-2xl border border-dashed border-neon/40 bg-panel p-8 text-center text-sm text-mute">
        {t("adm_soon")}
      </div>
    </div>
  );
}