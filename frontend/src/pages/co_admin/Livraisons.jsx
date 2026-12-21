import { useEffect, useState } from "react";
import api from "../../services/api";

function Livraisons() {
  const [livraisons, setLivraisons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const chargerLivraisons = async () => {
      try {
        const response = await api.get("/gestion/livraisons");
        setLivraisons(response.data);
      } catch (error) {
        setErreur("Impossible de charger les livraisons.");
      } finally {
        setChargement(false);
      }
    };

    chargerLivraisons();
  }, []);

  if (chargement) return <p>Chargement des livraisons...</p>;
  if (erreur) return <p>{erreur}</p>;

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
              <th>Convoyeur</th>
              <th>Statut</th>
            </tr>
          </thead>

          <tbody>
            {livraisons.map((livraison) => (
              <tr key={livraison.id}>
                <td>{livraison.id}</td>
                <td>{livraison.id_reservation}</td>
                <td>{livraison.id_convoyeur || "Non affecté"}</td>
                <td>{livraison.statutLivraison}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Livraisons;