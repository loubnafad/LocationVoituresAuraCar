import { useEffect, useState } from "react";
import api from "../services/api";

// Exemple d'appel à l'API (route publique)
export default function Catalogue() {
  const [voitures, setVoitures] = useState([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api.get("/voitures")
      .then((res) => setVoitures(res.data))
      .catch(() => setErreur("Impossible de charger les voitures"));
  }, []);

  if (erreur) return <p>{erreur}</p>;

  return (
    <ul>
      {voitures.map((v) => (
        <li key={v.id}>{v.marque} {v.modele} : {v.prixParJour} MAD/jour</li>
      ))}
    </ul>
  );
}
