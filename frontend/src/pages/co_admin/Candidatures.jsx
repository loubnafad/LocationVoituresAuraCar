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
    <div className="min-h-screen bg-edge p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-silver">
          Gestion des candidatures
        </h1>

        <p className="mb-6 text-mute">
          Consultez et gérez les candidatures des futurs convoyeurs.
        </p>

        {loading && (
          <p className="text-mute">Chargement des candidatures...</p>
        )}

        {erreur && <p className="text-red-300">{erreur}</p>}

        {!loading && !erreur && candidatures.length === 0 && (
          <div className="rounded-xl bg-panel p-8 text-center shadow">
            Aucune candidature pour le moment.
          </div>
        )}

        <div className="space-y-4">
          {candidatures.map((candidature) => {
            const statut =
              candidature.statut_candidature ||
              candidature.statut ||
              "En_Attente";

            return (
              <div
                key={candidature.id}
                className="rounded-xl bg-panel p-5 shadow"
              >
                <h2 className="text-lg font-bold text-silver">
                  {candidature.utilisateur?.nom ||
                    candidature.nom ||
                    "Candidat"}{" "}
                  {candidature.utilisateur?.prenom || candidature.prenom || ""}
                </h2>

                <p className="mt-2 text-sm text-mute">
                  Statut : <span className="text-silver">{statut}</span>
                </p>

                <p className="mt-4 text-mute">
                  Expérience :
                  <span className="ml-2 text-silver">
                    {candidature.experience || "Non renseignée"}
                  </span>
                </p>

                {candidature.copie_permis && (
                  <div className="mt-4">
                    <a
                      href={`http://localhost:8000/storage/${candidature.copie_permis}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block rounded-lg bg-edge px-4 py-2 text-sm text-silver"
                    >
                      Consulter le permis
                    </a>
                  </div>
                )}

                {statut === "En_Attente" && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() =>
                        changerStatut(candidature.id, "Acceptee")
                      }
                      className="rounded-lg bg-neon px-5 py-2 font-semibold text-ink transition hover:bg-cyan-300"
                    >
                      Accepter
                    </button>

                    <button
                      onClick={() =>
                        changerStatut(candidature.id, "Refusee")
                      }
                      className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white transition hover:bg-red-500"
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
