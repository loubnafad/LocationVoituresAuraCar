import { useEffect, useState } from "react";
import api from "../../services/api";

function Livraisons() {
  const [livraisons, setLivraisons] = useState([]);
  const [convoyeurs, setConvoyeurs] = useState([]);
  const [selection, setSelection] = useState({});
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Charger les livraisons et les convoyeurs
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const [resLivraisons, resConvoyeurs] = await Promise.all([
          api.get("/gestion/livraisons"),
          api.get("/gestion/convoyeurs"),
        ]);

        setLivraisons(resLivraisons.data);
        setConvoyeurs(resConvoyeurs.data);
      } catch (error) {
        setErreur("Impossible de charger les données.");
      } finally {
        setChargement(false);
      }
    };

    chargerDonnees();
  }, []);

  // Changer le convoyeur sélectionné
  const changerSelection = (idLivraison, idConvoyeur) => {
    setSelection({
      ...selection,
      [idLivraison]: idConvoyeur,
    });
  };

  // Affecter un convoyeur à une livraison
  const affecterConvoyeur = async (idLivraison) => {
    const idConvoyeur = selection[idLivraison];

    if (!idConvoyeur) {
      alert("Veuillez choisir un convoyeur.");
      return;
    }

    try {
      const response = await api.put(
        `/gestion/livraisons/${idLivraison}/affecter`,
        {
          id_convoyeur: idConvoyeur,
        }
      );

      alert(response.data.message);

      // Actualiser les livraisons
      const res = await api.get("/gestion/livraisons");
      setLivraisons(res.data);

      // Effacer la sélection après affectation
      setSelection({
        ...selection,
        [idLivraison]: "",
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Erreur lors de l'affectation du convoyeur."
      );
    }
  };

  if (chargement) {
    return <p>Chargement des livraisons...</p>;
  }

  if (erreur) {
    return <p>{erreur}</p>;
  }

  return (
    <div>
      <h1>Gestion des livraisons</h1>

      {livraisons.length === 0 ? (
        <p>Aucune livraison disponible.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Réservation</th>
              <th>Convoyeur actuel</th>
              <th>Choisir un convoyeur</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {livraisons.map((livraison) => (
              <tr key={livraison.id}>
                <td>{livraison.id}</td>

                <td>{livraison.id_reservation}</td>

                <td>
                  {livraison.id_convoyeur || "Non affecté"}
                </td>

                <td>
                  <select
                    value={selection[livraison.id] || ""}
                    onChange={(e) =>
                      changerSelection(
                        livraison.id,
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Choisir un convoyeur
                    </option>

                    {convoyeurs.map((convoyeur) => (
                      <option
                        key={convoyeur.id}
                        value={convoyeur.id}
                      >
                        {convoyeur.nom} {convoyeur.prenom}
                      </option>
                    ))}
                  </select>
                </td>

                <td>{livraison.statutLivraison}</td>

                <td>
                  <button
                    onClick={() =>
                      affecterConvoyeur(livraison.id)
                    }
                  >
                    Affecter
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Livraisons;
