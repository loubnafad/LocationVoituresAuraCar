
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Candidatures() {
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");

  const chargerCandidatures = async () => {
    try {
      setLoading(true);
      const response = await api.get("/gestion/candidatures");

      setCandidatures(response.data.candidatures || response.data);
      setErreur("");
    } catch (error) {
      setErreur("Impossible de charger les candidatures.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const changerStatut = async (id, statut) => {
    try {
      await api.put(`/gestion/candidatures/${id}/statut`, {
        statut_candidature: statut,
      });

      await chargerCandidatures();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Erreur lors de la modification du statut."
      );
    }
  };

  useEffect(() => {
    chargerCandidatures();
  }, []);

  return (
    <div className="min-h-screen bg-ink px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
            Espace gestion
          </p>

          <h1 className="text-3xl font-bold text-silver">
            Gestion des candidatures
          </h1>

          <p className="text-mute mt-2">
            Consultez et gérez les candidatures des futurs convoyeurs.
          </p>
        </div>

        {loading && (
          <p className="text-neon text-center py-8">
            Chargement des candidatures...
          </p>
        )}

        {erreur && (
          <p className="text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            {erreur}
          </p>
        )}

        {!loading && !erreur && candidatures.length === 0 && (
          <div className="bg-panel border border-edge rounded-xl p-8 text-center">
            <p className="text-silver font-semibold">
              Aucune candidature pour le moment.
            </p>
            <p className="text-mute mt-2">
              Les nouvelles candidatures apparaîtront ici.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {candidatures.map((candidature) => {
            const statut = candidature.statut_candidature;

            return (
              <div
                key={candidature.id}
                className="bg-panel border border-edge rounded-xl p-6 shadow-lg"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <h2 className="text-xl font-bold text-silver">
                    {candidature.utilisateur?.nom ||
                      candidature.nom ||
                      `Candidat #${candidature.id_candidat}`}
                  </h2>

                  <span className="text-neon text-sm font-semibold">
                    {statut || "En_Attente"}
                  </span>
                </div>

                <p className="text-mute mt-4">
                  Expérience :
                  <span className="text-silver ml-2">
                    {candidature.experience || "Non renseignée"}
                  </span>
                </p>

                {candidature.copie_permis && (
                  <a
                    href={`http://localhost:8000/storage/${candidature.copie_permis}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mt-4 text-neon hover:underline"
                  >
                    Consulter le permis
                  </a>
                )}

                {statut === "En_Attente" && (
                  <div className="flex flex-wrap gap-3 mt-5">
                    <button
                      onClick={() =>
                        changerStatut(candidature.id, "Acceptee")
                      }
                      className="bg-neon text-ink font-semibold rounded-lg px-5 py-2 hover:bg-cyan-300 transition"
                    >
                      Accepter
                    </button>

                    <button
                      onClick={() =>
                        changerStatut(candidature.id, "Refusee")
                      }
                      className="bg-red-600 text-white font-semibold rounded-lg px-5 py-2 hover:bg-red-500 transition"
                    >
                      Refuser
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
