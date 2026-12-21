
import { useEffect, useState } from "react";
import api from "../../services/api";

export default function CodesPromo() {
  const [codes, setCodes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api.get("/codes-promo")
      .then((response) => setCodes(response.data))
      .catch(() => setErreur("Impossible de charger les codes promo."))
      .finally(() => setChargement(false));
  }, []);

  if (chargement) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-mute">Chargement des codes promo...</p>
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
          Offres spéciales
        </p>

        <h1 className="text-3xl font-bold text-silver mb-3">
          Codes promo disponibles
        </h1>

        <p className="text-mute mb-8">
          Profitez des réductions proposées par AuraCar.
        </p>

        {codes.length === 0 ? (
          <div className="bg-panel border border-edge rounded-xl p-8 text-center">
            <p className="text-mute">
              Aucun code promo disponible actuellement.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {codes.map((code) => (
              <div
                key={code.id}
                className="bg-panel border border-edge rounded-2xl p-6 hover:border-neon transition"
              >
                <div className="flex justify-between items-center mb-5">
                  <span className="text-neon text-sm font-semibold uppercase">
                    Offre AuraCar
                  </span>
                  <span className="text-2xl font-bold text-neon">
                    -{code.reduction}%
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-silver mb-4">
                  {code.codePromo}
                </h2>

                <div className="border-t border-edge pt-4">
                  <p className="text-mute text-sm">
                    Date d'expiration
                  </p>
                  <p className="text-silver mt-1">
                    {code.dateExpiration}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
