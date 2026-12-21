
import { useEffect, useState } from "react";
import api from "../../services/api";

function Livraisons() {
  const [livraisons, setLivraisons] = useState([]);
  const [convoyeurs, setConvoyeurs] = useState([]);
  const [selection, setSelection] = useState({});
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const chargerDonnees = async () => {
    try {
      setChargement(true);

      const [resLivraisons, resConvoyeurs] = await Promise.all([
        api.get("/gestion/livraisons"),
        api.get("/gestion/convoyeurs"),
      ]);

      setLivraisons(resLivraisons.data);
      setConvoyeurs(resConvoyeurs.data);
      setErreur("");
    } catch (error) {
      setErreur("Impossible de charger les données.");
      console.error(error);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerDonnees();
  }, []);

  const changerSelection = (idLivraison, idConvoyeur) => {
    setSelection((ancienne) => ({
      ...ancienne,
      [idLivraison]: idConvoyeur,
    }));
  };

  const affecterConvoyeur = async (idLivraison) => {
    const idConvoyeur = selection[idLivraison];

    if (!idConvoyeur) {
      alert("Veuillez choisir un convoyeur.");
      return;
    }

    try {
      const response = await api.put(
        `/gestion/livraisons/${idLivraison}/affecter`,
        { id_convoyeur: idConvoyeur }
      );

      alert(response.data.message || "Convoyeur affecté avec succès.");

      setSelection((ancienne) => ({
        ...ancienne,
        [idLivraison]: "",
      }));

      await chargerDonnees();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Erreur lors de l'affectation du convoyeur."
      );
    }
  };

  if (chargement) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-neon font-semibold">
          Chargement des livraisons...
        </p>
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="min-h-screen bg-ink p-8">
        <p className="text-red-400 bg-red-500/10 p-4 rounded-lg">
          {erreur}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink px-4 py-10">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8">
          <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
            Espace gestion
          </p>

          <h1 className="text-3xl font-bold text-silver">
            Gestion des livraisons
          </h1>

          <p className="text-mute mt-2">
            Consultez les livraisons et affectez les convoyeurs disponibles.
          </p>
        </div>

        <div className="bg-panel border border-edge rounded-xl p-5 mb-6">
          <p className="text-mute text-sm">Nombre de livraisons</p>
          <p className="text-3xl text-neon font-bold mt-1">
            {livraisons.length}
          </p>
        </div>

        {livraisons.length === 0 ? (
          <div className="bg-panel border border-edge rounded-xl p-8 text-center">
            <p className="text-silver font-semibold">
              Aucune livraison disponible.
            </p>
          </div>
        ) : (
          <div className="bg-panel border border-edge rounded-xl overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-ink text-mute text-sm">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Réservation</th>
                  <th className="p-4">Convoyeur actuel</th>
                  <th className="p-4">Choisir un convoyeur</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {livraisons.map((livraison) => (
                  <tr
                    key={livraison.id}
                    className="border-t border-edge text-silver hover:bg-ink/50 transition"
                  >
                    <td className="p-4">{livraison.id}</td>

                    <td className="p-4">
                      {livraison.id_reservation}
                    </td>

                    <td className="p-4">
                      {livraison.id_convoyeur || "Non affecté"}
                    </td>

                    <td className="p-4">
                      <select
                        value={selection[livraison.id] || ""}
                        onChange={(e) =>
                          changerSelection(livraison.id, e.target.value)
                        }
                        className="bg-ink border border-edge rounded-lg p-2 text-silver w-full focus:outline-none focus:border-neon"
                      >
                        <option value="">Choisir un convoyeur</option>

                        {convoyeurs.map((convoyeur) => (
                          <option key={convoyeur.id} value={convoyeur.id}>
                            {convoyeur.nom} {convoyeur.prenom}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="p-4">
                      <span className="text-neon text-sm">
                        {livraison.statutLivraison ||
                          livraison.statut_livraison ||
                          "Non renseigné"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => affecterConvoyeur(livraison.id)}
                        className="bg-neon text-ink font-semibold rounded-lg px-4 py-2 hover:bg-cyan-300 transition"
                      >
                        Affecter
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Livraisons;
