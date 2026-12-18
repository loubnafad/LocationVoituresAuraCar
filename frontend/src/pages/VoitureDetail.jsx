import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../services/api";

const STORAGE = import.meta.env.VITE_STORAGE_URL;

export default function VoitureDetail() {
  const { id } = useParams();                    // le numéro dans l'adresse /voitures/5
  const [searchParams] = useSearchParams();      // les dates éventuelles (?date_debut=...)
  const [voiture, setVoiture] = useState(null);
  const [indexImage, setIndexImage] = useState(0); // quelle image est affichée en grand
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api
      .get(`/voitures/${id}`)
      .then((res) => setVoiture(res.data))
      .catch((err) => {
        if (err.response?.status === 404) setErreur("Cette voiture n'existe pas.");
        else setErreur("Impossible de charger la voiture.");
      });
  }, [id]);

  if (erreur) {
    return (
      <div>
        <p className="text-red-600">{erreur}</p>
        <Link to="/catalogue" className="underline">Retour au catalogue</Link>
      </div>
    );
  }
  if (!voiture) return <p>Chargement...</p>;

  const images = voiture.images;
  const query = searchParams.toString();

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/catalogue" className="underline text-sm">← Retour au catalogue</Link>

      <div className="grid gap-8 md:grid-cols-2 mt-4">
        {/* ---------- Galerie ---------- */}
        <div>
          {images.length > 0 ? (
            <>
              <img src={`${STORAGE}/${images[indexImage].chemin}`}
                   alt={`${voiture.marque} ${voiture.modele}`}
                   className="w-full h-80 object-cover rounded" />
              <div className="flex gap-2 mt-2 flex-wrap">
                {images.map((img, i) => (
                  <img key={img.id}
                       src={`${STORAGE}/${img.chemin}`}
                       alt=""
                       onClick={() => setIndexImage(i)}
                       className={`w-20 h-14 object-cover rounded cursor-pointer ${
                         i === indexImage ? "ring-2 ring-black" : "opacity-70"
                       }`} />
                ))}
              </div>
            </>
          ) : (
            <div className="w-full h-80 bg-gray-200 flex items-center justify-center rounded text-gray-500">
              Pas d'image
            </div>
          )}
        </div>

        {/* ---------- Informations ---------- */}
        <div>
          <h1 className="text-2xl font-bold">{voiture.marque} {voiture.modele}</h1>
          <p className="text-gray-600">{voiture.CategorieVoiture}</p>
          <p className="text-3xl font-bold my-4">{Number(voiture.prixParJour)} MAD / jour</p>

          <ul className="space-y-1 mb-4">
            <li>Places : {voiture.nbPlaces ?? "—"}</li>
            <li>Carburant : {voiture.carburant ?? "—"}</li>
            <li>Boîte de vitesse : {voiture.boiteVitesse ?? "—"}</li>
          </ul>

          {voiture.description && <p className="mb-6">{voiture.description}</p>}

          {/* La page de réservation sera faite par le membre 2 */}
          <Link to={`/reservation/${voiture.id}${query ? "?" + query : ""}`}
                className="inline-block bg-black text-white rounded px-6 py-3">
            Réserver
          </Link>
        </div>
      </div>
    </div>
  );
}