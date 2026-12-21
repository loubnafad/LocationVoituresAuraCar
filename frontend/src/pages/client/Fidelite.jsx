
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Fidelite() {
  const [points, setPoints] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api.get("/client/fidelite")
      .then((response) => setPoints(response.data))
      .catch(() => setErreur("Impossible de charger vos points de fidélité."));
  }, []);

  if (erreur) {
    return (
      <div className="min-h-screen bg-ink p-6">
        <div className="max-w-4xl mx-auto bg-panel border border-edge rounded-xl p-6">
          <p className="text-red-400">{erreur}</p>
        </div>
      </div>
    );
  }

  if (points === null) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-mute">Chargement de vos points...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink px-4 py-12">
      <div className="max-w-4xl mx-auto">

        <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
          Programme de fidélité
        </p>

        <h1 className="text-3xl font-bold text-silver mb-3">
          Mes points de fidélité
        </h1>

        <p className="text-mute mb-8">
          Retrouvez ici votre solde de points fidélité AuraCar.
        </p>

        <div className="bg-panel border border-edge rounded-2xl p-8">
          <p className="text-mute mb-3">
            Vos points disponibles
          </p>

          <p className="text-5xl font-bold text-neon">
            {points.points ?? points.points_fidelite ?? 0}
          </p>

          <p className="text-mute mt-4">
            Merci de votre fidélité !
          </p>
        </div>

      </div>
    </div>
  );
}
