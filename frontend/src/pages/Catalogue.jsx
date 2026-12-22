import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { Users, Settings2, Fuel, Car } from "lucide-react";
import BoutonsReserver from "../components/BoutonsReserver";
import { useLang } from "../context/LanguageContext";

const STORAGE = import.meta.env.VITE_STORAGE_URL;

// Animation du conteneur
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.3,
    },
  },
};

// Animation des cartes
const cardVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.1,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.7,
    },
  },
};

function Catalogue() {
  const { lang, t } = useLang();
  const direction = lang === "ar" ? "rtl" : "ltr";

  const [voitures, setVoitures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Filtres
  const [recherche, setRecherche] = useState("");

  // La catégorie peut venir de l'adresse
  const [categorie, setCategorie] = useState(() => {
    const demandee = new URLSearchParams(window.location.search).get(
      "categorie"
    );

    return ["Ville", "Mariage", "Montagne", "VIP"].includes(demandee)
      ? demandee
      : "Toutes";
  });

  const [prixMax, setPrixMax] = useState(10000);
  const [tri, setTri] = useState("default");

  // Pagination
  const [searchParams, setSearchParams] = useSearchParams();
  const pageActuelle = Number(searchParams.get("page")) || 1;

  // Changer de page
  const allerPage = (nouvellePage) => {
    setSearchParams((params) => {
      params.set("page", String(nouvellePage));
      return params;
    });
  };

  // Choisir une catégorie
  const changerCategorie = (valeur) => {
    setCategorie(valeur);

    setSearchParams(
      (params) => {
        if (valeur === "Toutes") {
          params.delete("categorie");
        } else {
          params.set("categorie", valeur);
        }

        params.delete("page");
        return params;
      },
      { replace: true }
    );
  };

  // Remonter en haut lorsque la page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pageActuelle]);

  const voituresParPage = 6;

  // Récupération des voitures depuis Laravel
  useEffect(() => {
    const chargerVoitures = async () => {
      try {
        setChargement(true);
        setErreur("");

        const res = await api.get("/voitures");

        const donnees = Array.isArray(res.data)
          ? res.data
          : res.data.data || [];

        setVoitures(donnees);
      } catch (error) {
        console.error("Erreur API :", error);

        setErreur(t("load_error"));
      } finally {
        setChargement(false);
      }
    };

    chargerVoitures();
  }, [lang]);

  // Récupérer l'image principale
  const getImage = (voiture) => {
    const images = voiture.images || [];

    const imagePrincipale =
      images.find((img) => img.est_principale) || images[0];

    if (
      !imagePrincipale?.chemin ||
      typeof imagePrincipale.chemin !== "string"
    ) {
      return null;
    }

    if (imagePrincipale.chemin.startsWith("http")) {
      return imagePrincipale.chemin;
    }

    return `${STORAGE}/${imagePrincipale.chemin}`;
  };

  // Catégorie provenant de la base de données
  const getCategorie = (voiture) => {
    const valeur = voiture.CategorieVoiture || "Automobile";

    const cles = {
      Ville: "cat_Ville",
      Mariage: "cat_Mariage",
      Montagne: "cat_Montagne",
      VIP: "cat_VIP",
    };

    return cles[valeur] ? t(cles[valeur]) : valeur;
  };

  // Filtrage et tri
  const voituresFiltrees = useMemo(() => {
    let resultat = voitures.filter((voiture) => {
      const nom = `${voiture.marque || ""} ${voiture.modele || ""}`;

      const correspondRecherche = nom
        .toLowerCase()
        .includes(recherche.toLowerCase());

      const correspondCategorie =
        categorie === "Toutes" ||
        voiture.CategorieVoiture === categorie;

      const correspondPrix =
        Number(voiture.prixParJour) <= prixMax;

      return (
        correspondRecherche &&
        correspondCategorie &&
        correspondPrix
      );
    });

    if (tri === "croissant") {
      resultat.sort(
        (a, b) =>
          Number(a.prixParJour) - Number(b.prixParJour)
      );
    }

    if (tri === "decroissant") {
      resultat.sort(
        (a, b) =>
          Number(b.prixParJour) - Number(a.prixParJour)
      );
    }

    return resultat;
  }, [voitures, recherche, categorie, prixMax, tri]);

  // Pagination
  const totalPages = Math.ceil(
    voituresFiltrees.length / voituresParPage
  );

  const voituresAffichees = voituresFiltrees.slice(
    (pageActuelle - 1) * voituresParPage,
    pageActuelle * voituresParPage
  );

  // Réinitialiser les filtres
  const reinitialiserFiltres = () => {
    setRecherche("");
    setCategorie("Toutes");
    setPrixMax(10000);
    setTri("default");
    setSearchParams({}, { replace: true });
  };

  return (
    <div
      dir={direction}
      className="min-h-screen bg-ink px-4 py-10 sm:px-8 lg:px-12"
    >
      {/* EN-TÊTE */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="mx-auto mb-10 max-w-7xl"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neon">
          {t("catalogue_eyebrow")}
        </p>

        <h1 className="text-3xl font-bold text-silver sm:text-4xl">
          {t("catalogue_title")}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-mute">
          {t("catalogue_subtitle")}
        </p>
      </motion.div>

      {/* CONTENU PRINCIPAL */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">

        {/* FILTRES À GAUCHE */}
        <motion.aside
          initial={{ opacity: 0, x: direction === "rtl" ? 20 : -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          className="h-fit rounded-2xl border border-edge bg-panel p-5 shadow-sm lg:sticky lg:top-24"
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-silver">
              {t("filters")}
            </h2>

            <button
              onClick={reinitialiserFiltres}
              className="text-xs font-medium text-neon transition hover:text-silver"
            >
              {t("reset")}
            </button>
          </div>

          {/* RECHERCHE */}
          <div className="mb-6">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mute">
              {t("search_car")}
            </label>

            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder={t("search_placeholder")}
              className="w-full rounded-xl border border-edge bg-ink px-3 py-3 text-sm outline-none transition focus:border-neon"
            />
          </div>

          {/* CATÉGORIE */}
          <div className="mb-6">
            <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-mute">
              {t("category")}
            </label>

            <div className="space-y-3">
              {[
                { label: t("all_cars"), value: "Toutes" },
                { label: t("cat_Ville"), value: "Ville" },
                { label: t("cat_Mariage"), value: "Mariage" },
                { label: t("cat_Montagne"), value: "Montagne" },
                { label: t("cat_VIP"), value: "VIP" },
              ].map((item) => (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center gap-3 text-sm text-mute transition hover:text-neon"
                >
                  <input
                    type="radio"
                    name="categorie"
                    value={item.value}
                    checked={categorie === item.value}
                    onChange={(e) => changerCategorie(e.target.value)}
                    className="accent-cyan-400"
                  />

                  {item.label}
                </label>
              ))}
            </div>
          </div>

          {/* PRIX MAXIMUM */}
          <div className="mb-6 border-t border-edge pt-5">
            <div className="mb-3 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-mute">
                {t("max_price")}
              </label>

              <span className="text-sm font-bold text-silver">
                {prixMax.toLocaleString(
                  lang === "ar" ? "ar-MA" : "fr-FR"
                )}{" "}
                DH
              </span>
            </div>

            <input
              type="range"
              min="100"
              max="10000"
              step="100"
              value={prixMax}
              onChange={(e) => setPrixMax(Number(e.target.value))}
              className="w-full cursor-pointer accent-cyan-400"
            />

            <div className="mt-2 flex justify-between text-xs text-mute/70">
              <span>100 DH</span>
              <span>10 000 DH</span>
            </div>
          </div>

          {/* TRI */}
          <div className="border-t border-edge pt-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-mute">
              {t("sort_price")}
            </label>

            <select
              value={tri}
              onChange={(e) => setTri(e.target.value)}
              className="w-full rounded-xl border border-edge bg-ink px-3 py-3 text-sm outline-none transition focus:border-neon"
            >
              <option value="default">{t("default_order")}</option>
              <option value="croissant">{t("price_ascending")}</option>
              <option value="decroissant">{t("price_descending")}</option>
            </select>
          </div>

          {/* NOMBRE DE VOITURES */}
          <div className="mt-6 rounded-xl bg-panel p-4">
            <p className="text-xs text-mute">
              {t("vehicles_found")}
            </p>

            <p className="mt-1 text-2xl font-bold text-silver">
              {voituresFiltrees.length}
            </p>
          </div>
        </motion.aside>

        {/* VOITURES À DROITE */}
        <section className="min-w-0">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-mute">
              {t("displaying")}{" "}
              <span className="font-semibold text-silver">
                {voituresAffichees.length}
              </span>{" "}
              {t("cars")}
            </p>

            <span className="rounded-full bg-panel px-4 py-2 text-xs text-mute shadow-sm">
              {t("collection")}
            </span>
          </div>

          {/* CHARGEMENT */}
          {chargement && (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-edge border-t-neon" />

              <p className="mt-4 text-sm text-mute">
                {t("loading_cars")}
              </p>
            </div>
          )}

          {/* ERREUR */}
          {!chargement && erreur && (
            <div className="rounded-2xl bg-red-50 p-6 text-center text-sm text-red-600">
              {erreur}
            </div>
          )}

          {/* CARTES */}
          {!chargement && !erreur && (
            <>
              {voituresAffichees.length > 0 ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${recherche}-${categorie}-${prixMax}-${tri}-${pageActuelle}`}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                  >
                    {voituresAffichees.map((voiture) => {
                      const image = getImage(voiture);

                      const disponible =
                        voiture.StatutVoiture === "Disponible";

                      return (
                        <motion.article
                          key={voiture.id}
                          variants={cardVariants}
                          whileHover={{
                            y: -4,
                            transition: {
                              duration: 0.6,
                              ease: "easeInOut",
                            },
                          }}
                          className="group overflow-hidden rounded-2xl border border-edge bg-panel shadow-sm transition-shadow duration-700 hover:shadow-xl hover:shadow-black/40"
                        >
                          {/* IMAGE */}
                          <div className="relative h-40 overflow-hidden bg-edge">
                            {image ? (
                              <img
                                src={image}
                                alt={`${voiture.marque} ${voiture.modele}`}
                                className="h-full w-full object-cover transition-transform duration-1000 ease-in-out group-hover:scale-110"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-mute/70">
                                {t("image_unavailable")}
                              </div>
                            )}

                            {/* CATÉGORIE */}
                            <span className="absolute left-3 top-3 rounded-full bg-panel/95 px-3 py-1.5 text-[10px] font-semibold text-silver shadow-sm">
                              {getCategorie(voiture)}
                            </span>

                            {/* DISPONIBILITÉ */}
                            <span
                              className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                                disponible
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-orange-500/15 text-orange-300"
                              }`}
                            >
                              {disponible
                                ? t("available")
                                : t("unavailable")}
                            </span>
                          </div>

                          {/* INFORMATIONS */}
                          <div className="p-4">
                            <h3 className="truncate text-base font-bold text-silver transition-colors duration-500 group-hover:text-neon">
                              <Link
                                to={`/voitures/${voiture.id}?page=${pageActuelle}`}
                              >
                                {voiture.marque} {voiture.modele}
                              </Link>
                            </h3>

                            <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-mute/70">
                              {voiture.description ||
                                t("catalogue_subtitle")}
                            </p>

                            {/* CARACTÉRISTIQUES */}
                            <div className="my-4 grid grid-cols-3 border-y border-edge py-3">
                              <div className="text-center">
                                <Users className="mx-auto h-4 w-4 text-neon" />

                                <p className="mt-1 text-xs font-semibold text-silver">
                                  {voiture.nbPlaces ?? "—"}
                                </p>

                                <p className="text-[10px] text-mute/70">
                                  {t("places")}
                                </p>
                              </div>

                              <div className="border-x border-edge text-center">
                                <Settings2 className="mx-auto h-4 w-4 text-neon" />

                                <p className="mt-1 text-xs font-semibold text-silver">
                                  {voiture.boiteVitesse || "—"}
                                </p>

                                <p className="text-[10px] text-mute/70">
                                  {t("gearbox")}
                                </p>
                              </div>

                              <div className="text-center">
                                <Fuel className="mx-auto h-4 w-4 text-neon" />

                                <p className="mt-1 text-xs font-semibold text-silver">
                                  {voiture.carburant || "—"}
                                </p>

                                <p className="text-[10px] text-mute/70">
                                  {t("fuel")}
                                </p>
                              </div>
                            </div>

                            {/* PRIX */}
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-xl font-bold text-silver">
                                  {Number(
                                    voiture.prixParJour
                                  ).toLocaleString(
                                    lang === "ar" ? "ar-MA" : "fr-FR"
                                  )}{" "}
                                  <span className="text-xs font-semibold">
                                    DH
                                  </span>
                                </p>

                                <p className="text-[10px] text-mute/70">
                                  {t("per_day_catalogue")}
                                </p>
                              </div>
                            </div>

                            {/* BOUTONS DE RÉSERVATION */}
                            <BoutonsReserver
                              voiture={voiture}
                              lien={`/voitures/${voiture.id}?page=${pageActuelle}`}
                              className="mt-4"
                            />
                          </div>
                        </motion.article>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-panel px-5 py-20 text-center shadow-sm"
                >
                  <Car
                    className="mx-auto mb-4 h-10 w-10 text-neon"
                    strokeWidth={1.5}
                  />

                  <h3 className="text-lg font-bold text-silver">
                    {t("no_cars")}
                  </h3>

                  <p className="mt-2 text-sm text-mute/70">
                    {t("modify_search")}
                  </p>

                  <button
                    onClick={reinitialiserFiltres}
                    className="mt-5 rounded-xl bg-neon px-5 py-3 text-xs font-semibold text-ink transition hover:bg-cyan-300"
                  >
                    {t("reset_filters")}
                  </button>
                </motion.div>
              )}

              {/* PAGINATION */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    disabled={pageActuelle === 1}
                    onClick={() => allerPage(pageActuelle - 1)}
                    className="rounded-lg border border-edge bg-panel px-4 py-2 text-sm text-silver transition hover:bg-neon hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    {direction === "rtl" ? "→" : "←"}
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      onClick={() => allerPage(page)}
                      className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                        pageActuelle === page
                          ? "bg-neon text-ink"
                          : "border border-edge bg-panel text-mute hover:border-neon hover:text-neon"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    disabled={pageActuelle === totalPages}
                    onClick={() => allerPage(pageActuelle + 1)}
                    className="rounded-lg border border-edge bg-panel px-4 py-2 text-sm text-silver transition hover:bg-neon hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    {direction === "rtl" ? "←" : "→"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Catalogue;