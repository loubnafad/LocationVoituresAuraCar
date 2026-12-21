
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Livraisons() {
  const [livraisons, setLivraisons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const chargerLivraisons = async () => {
    try {
      const response = await api.get("/convoyeur/livraisons");
      setLivraisons(response.data);
      setErreur("");
    } catch (error) {
      setErreur("Impossible de charger vos livraisons.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerLivraisons();
  }, []);

  const changerStatut = async (id, statut) => {
    setMessage("");

    try {
      const response = await api.put(
        `/convoyeur/livraisons/${id}/statut`,
        { statutLivraison: statut }
      );

      setMessage(response.data.message || "Statut modifié avec succès.");
      await chargerLivraisons();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Erreur lors de la modification du statut."
      );
    }
  };

  if (chargement) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-mute">Chargement des livraisons...</p>
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="min-h-screen bg-ink p-6">
        <p className="text-red-400">{erreur}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink px-4 py-12">
      <div className="max-w-6xl mx-auto">

        <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
          Espace professionnel
        </p>

        <h1 className="text-3xl font-bold text-silver mb-3">
          Mes livraisons
        </h1>

        <p className="text-mute mb-8">
          Consultez vos missions et actualisez leur statut.
        </p>

        {message && (
          <div className="bg-panel border border-edge text-neon p-4 rounded-xl mb-6">
            {message}
          </div>
        )}

        {livraisons.length === 0 ? (
          <div className="bg-panel border border-edge rounded-xl p-8 text-center">
            <p className="text-mute">
              Aucune livraison ne vous est affectée actuellement.
            </p>
          </div>
        ) : (
          <div className="bg-panel border border-edge rounded-2xl overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-edge text-neon">
                  <th className="p-4">ID</th>
                  <th className="p-4">Réservation</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4">Modifier le statut</th>
                </tr>
              </thead>

              <tbody>
                {livraisons.map((livraison) => {
                  const statut =
                    livraison.statutLivraison || livraison.statut_livraison;

                  return (
                    <tr key={livraison.id} className="border-b border-edge">
                      <td className="p-4 text-silver">
                        {livraison.id}
                      </td>

                      <td className="p-4 text-silver">
                        {livraison.id_reservation}
                      </td>

                      <td className="p-4 text-mute">
                        {statut}
                      </td>

                      <td className="p-4">
                        <select
                          value={statut || "En_Cours"}
                          onChange={(e) =>
                            changerStatut(livraison.id, e.target.value)
                          }
                          className="bg-ink border border-edge text-silver rounded-lg p-2 focus:border-neon outline-none"
                        >
                          <option value="En_Cours">En cours</option>
                          <option value="Livree">Livrée</option>
                          <option value="Annulee">Annulée</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
