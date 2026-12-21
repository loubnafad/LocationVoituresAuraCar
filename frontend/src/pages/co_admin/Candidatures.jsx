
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
        statut: statut,
      });

      chargerCandidatures();
    } catch (error) {
      alert("Erreur lors de la modification du statut.");
      console.error(error);
    }
  };

  useEffect(() => {
    chargerCandidatures();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Gestion des candidatures
        </h1>

        <p className="mb-6 text-gray-500">
          Consultez et gérez les candidatures des futurs convoyeurs.
        </p>

        {loading && <p>Chargement des candidatures...</p>}

        {erreur && <p className="text-red-600">{erreur}</p>}

        {!loading && !erreur && candidatures.length === 0 && (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            Aucune candidature pour le moment.
          </div>
        )}

        <div className="space-y-4">
          {candidatures.map((candidature) => (
            <div
              key={candidature.id}
              className="rounded-xl bg-white p-5 shadow"
            >
              <h2 className="text-lg font-bold text-gray-800">
                {candidature.utilisateur?.nom ||
                  candidature.nom ||
                  "Candidat"}
                {" "}
                {candidature.utilisateur?.prenom ||
                  candidature.prenom ||
                  ""}
              </h2>

              <p className="mt-2 text-gray-600">
                Expérience : {candidature.experience || "Non renseignée"}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Statut : {candidature.statut || "En attente"}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                {candidature.cv && (
                  <a
                    href={`http://localhost:8000/storage/${candidature.cv}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-gray-200 px-4 py-2 text-sm"
                  >
                    Voir le CV
                  </a>
                )}

                <button
                  onClick={() =>
                    changerStatut(candidature.id, "Acceptee")
                  }
                  className="rounded-lg bg-teal-600 px-4 py-2 text-sm text-white"
                >
                  Accepter
                </button>

                <button
                  onClick={() =>
                    changerStatut(candidature.id, "Refusee")
                  }
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
                >
                  Refuser
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
