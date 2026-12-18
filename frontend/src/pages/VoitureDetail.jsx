import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { BoutonWhatsApp } from "../components/BoutonsReserver";

const STORAGE = import.meta.env.VITE_STORAGE_URL;

export default function VoitureDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const pageCatalogue = searchParams.get("page") || "1";

  const [voiture, setVoiture] = useState(null);
  const [indexImage, setIndexImage] = useState(0);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api
      .get(`/voitures/${id}`)
      .then((res) => {
        setVoiture(res.data);
        setIndexImage(0);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setErreur("Cette voiture n'existe pas.");
        } else {
          setErreur("Impossible de charger la voiture.");
        }
      });
  }, [id]);

  if (erreur) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink px-4">
        <div className="rounded-2xl bg-panel p-10 text-center shadow-sm">
          <p className="mb-5 text-lg font-semibold text-red-600">
            {erreur}
          </p>

          <Link
            to={`/catalogue?page=${pageCatalogue}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-mute transition hover:text-neon"
          >
            <span>←</span>
            Retour au catalogue
          </Link>

        </div>
      </div>
    );
  }

  if (!voiture) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ink">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-edge border-t-neon" />
        <p className="mt-4 text-sm text-mute">
          Chargement du véhicule...
        </p>
      </div>
    );
  }

  const images = voiture.images || [];
  const query = searchParams.toString();

  const imageActuelle = images[indexImage];

  const imageUrl = (chemin) => {
    if (!chemin) return "";
    if (chemin.startsWith("http")) return chemin;
    return `${STORAGE}/${chemin}`;
  };

  return (
    <div className="min-h-screen bg-ink px-4 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* RETOUR AU CATALOGUE */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Link
           to={`/catalogue?page=${pageCatalogue}`}

            className="inline-flex items-center gap-2 text-sm font-medium text-mute transition hover:text-neon"
          >
            <span>←</span>
            Retour au catalogue
          </Link>
        </motion.div>

        {/* TITRE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="mb-8 mt-7"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon">
            Découvrez notre collection
          </p>

          <h1 className="text-3xl font-bold text-silver sm:text-4xl">
            {voiture.marque} {voiture.modele}
          </h1>

          <p className="mt-2 text-sm text-mute">
            {voiture.CategorieVoiture}
          </p>
        </motion.div>

        {/* CONTENU PRINCIPAL */}
        <div className="grid items-start gap-8 md:grid-cols-2">

          {/* GALERIE PHOTOS */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            className="min-w-0"
          >
            <div className="overflow-hidden rounded-3xl border border-edge bg-panel p-2 shadow-sm">

              {/* GRANDE IMAGE */}
              <div className="relative h-72 overflow-hidden rounded-2xl bg-edge sm:h-[420px]">
                <AnimatePresence mode="wait">
                  {imageActuelle ? (
                    <motion.img
                      key={imageActuelle.id}
                      src={imageUrl(imageActuelle.chemin)}
                      alt={`${voiture.marque} ${voiture.modele}`}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7 }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-mute/70">
                      Pas d'image disponible
                    </div>
                  )}
                </AnimatePresence>

                <span className="absolute left-4 top-4 rounded-full bg-panel/95 px-4 py-2 text-xs font-semibold text-silver shadow-sm">
                  {voiture.CategorieVoiture}
                </span>
              </div>

              {/* MINIATURES */}
              {images.length > 0 && (
                <div className="mt-3 flex gap-3 overflow-x-auto p-1">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setIndexImage(i)}
                      aria-label={`Afficher la photo ${i + 1}`}
                      aria-pressed={i === indexImage}
                      className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-xl transition-all duration-500 ${i === indexImage
                        ? "ring-2 ring-neon ring-offset-2"
                        : "opacity-60 hover:opacity-100"
                        }`}
                    >
                      <img
                        src={imageUrl(img.chemin)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* INFORMATIONS */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
            className="min-w-0"
          >
            <div className="rounded-3xl border border-edge bg-panel p-6 shadow-sm sm:p-8">

              {/* PRIX */}
              <div className="border-b border-edge pb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-mute/70">
                  Tarif de location
                </p>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-silver">
                    {Number(voiture.prixParJour).toLocaleString("fr-FR")}
                  </span>

                  <span className="text-sm font-semibold text-neon">
                    DH / jour
                  </span>
                </div>
              </div>

              {/* CARACTÉRISTIQUES */}
              <div className="py-6">
                <h2 className="mb-5 text-lg font-bold text-silver">
                  Caractéristiques du véhicule
                </h2>

                <div className="grid grid-cols-2 gap-3">

                  <div className="rounded-xl bg-ink p-4">
                    <span className="text-xs text-mute/70">
                      Nombre de places
                    </span>
                    <p className="mt-2 font-semibold text-silver">
                      {voiture.nbPlaces ?? "—"} places
                    </p>
                  </div>

                  <div className="rounded-xl bg-ink p-4">
                    <span className="text-xs text-mute/70">
                      Carburant
                    </span>
                    <p className="mt-2 font-semibold text-silver">
                      {voiture.carburant ?? "—"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-ink p-4">
                    <span className="text-xs text-mute/70">
                      Boîte de vitesse
                    </span>
                    <p className="mt-2 font-semibold text-silver">
                      {voiture.boiteVitesse ?? "—"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-ink p-4">
                    <span className="text-xs text-mute/70">
                      Catégorie
                    </span>
                    <p className="mt-2 font-semibold text-silver">
                      {voiture.CategorieVoiture ?? "—"}
                    </p>
                  </div>

                </div>
              </div>

              {/* DESCRIPTION */}
              {voiture.description && (
                <div className="border-t border-edge py-6">
                  <h2 className="mb-3 text-lg font-bold text-silver">
                    À propos du véhicule
                  </h2>

                  <p className="text-sm leading-7 text-mute">
                    {voiture.description}
                  </p>
                </div>
              )}

              {/* RÉSERVATION */}
              <div className="border-t border-edge pt-6">
                <Link
                  to={`/reservation/${voiture.id}${query ? "?" + query : ""}`}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-neon px-6 py-4 text-sm font-semibold text-ink transition-all duration-500 hover:-translate-y-1 hover:bg-cyan-300 hover:shadow-lg"
                >
                  Réserver

                  <span className="transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </Link>

                <BoutonWhatsApp voiture={voiture} />

                <p className="mt-3 text-center text-xs text-mute/70">
                  Profitez d'une expérience de location avec AuraCar.
                </p>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}