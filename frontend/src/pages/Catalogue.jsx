import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const STORAGE = import.meta.env.VITE_STORAGE_URL;

export default function Catalogue() {
  const [voitures, setVoitures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Les valeurs des champs de filtre
  const [filtres, setFiltres] = useState({
    date_debut: "",
    date_fin: "",
    categorie: "",
    prix_max: "",
  });

  // Appelle l'API en n'envoyant que les filtres remplis
  const chargerVoitures = () => {
    const params = {};
    Object.entries(filtres).forEach(([cle, valeur]) => {
      if (valeur) params[cle] = valeur;
    });

    api
      .get("/voitures", { params })
      .then((res) => {
        setVoitures(res.data);
        setErreur("");
      })
      .catch((err) => {
        if (err.response?.status === 422) {
          setErreur("Vérifiez vos dates : la date de fin doit être après la date de début.");
        } else {
          setErreur("Impossible de charger les voitures.");
        }
      })
      .finally(() => setChargement(false));
  };

  // Au premier affichage de la page : charger toutes les voitures
  useEffect(() => {
    chargerVoitures();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Met à jour un seul filtre quand on tape dans un champ
  const changerFiltre = (e) => {
    setFiltres({ ...filtres, [e.target.name]: e.target.value });
  };

  const rechercher = (e) => {
    e.preventDefault();
    setChargement(true);
    chargerVoitures();
  };

  const reinitialiser = () => {
    setFiltres({ date_debut: "", date_fin: "", categorie: "", prix_max: "" });
    // on attend que l'état soit vidé avant de recharger
    setTimeout(() => window.location.reload(), 0);
  };

  // Garde les dates choisies pour les transmettre à la page détail
  const dates = new URLSearchParams();
  if (filtres.date_debut && filtres.date_fin) {
    dates.set("date_debut", filtres.date_debut);
    dates.set("date_fin", filtres.date_fin);
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Nos voitures</h1>

      {/* ---------- Filtres ---------- */}
      <form onSubmit={rechercher} className="grid gap-3 md:grid-cols-5 mb-6 items-end">
        <label className="flex flex-col text-sm">
          Du
          <input type="date" name="date_debut" value={filtres.date_debut}
                 onChange={changerFiltre} className="border rounded p-2" />
        </label>
        <label className="flex flex-col text-sm">
          Au
          <input type="date" name="date_fin" value={filtres.date_fin}
                 onChange={changerFiltre} className="border rounded p-2" />
        </label>
        <label className="flex flex-col text-sm">
          Catégorie
          <select name="categorie" value={filtres.categorie}
                  onChange={changerFiltre} className="border rounded p-2">
            <option value="">Toutes</option>
            <option value="Ville">Ville</option>
            <option value="Mariage">Mariage</option>
            <option value="Montagne">Montagne</option>
            <option value="VIP">VIP</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Prix max / jour (MAD)
          <input type="number" min="0" name="prix_max" value={filtres.prix_max}
                 onChange={changerFiltre} className="border rounded p-2" />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="bg-black text-white rounded px-4 py-2">
            Rechercher
          </button>
          <button type="button" onClick={reinitialiser} className="border rounded px-3 py-2">
            Effacer
          </button>
        </div>
      </form>

      {/* ---------- Résultats ---------- */}
      {erreur && <p className="text-red-600 mb-4">{erreur}</p>}
      {chargement && <p>Chargement...</p>}
      {!chargement && !erreur && voitures.length === 0 && (
        <p>Aucune voiture disponible pour ces critères.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {voitures.map((v) => {
          // L'image principale, sinon la première, sinon aucune
          const image = v.images.find((i) => i.est_principale) || v.images[0];
          const lien = `/voitures/${v.id}${dates.toString() ? "?" + dates.toString() : ""}`;

          return (
            <Link key={v.id} to={lien} className="border rounded overflow-hidden shadow hover:shadow-lg">
              {image ? (
                <img src={`${STORAGE}/${image.chemin}`}
                     alt={`${v.marque} ${v.modele}`}
                     className="w-full h-48 object-cover" />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500">
                  Pas d'image
                </div>
              )}
              <div className="p-4">
                <h2 className="font-semibold">{v.marque} {v.modele}</h2>
                <p className="text-sm text-gray-600">{v.CategorieVoiture}</p>
                <p className="mt-2 font-bold">{Number(v.prixParJour)} MAD / jour</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}