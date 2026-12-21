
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

    if (chargement) return <p className="p-6">Chargement...</p>;
    if (erreur) return <p className="p-6 text-red-500">{erreur}</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">
                Codes promo disponibles
            </h1>

            {codes.length === 0 ? (
                <p>Aucun code promo disponible actuellement.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {codes.map((code) => (
                        <div
                            key={code.id}
                            className="border rounded-xl p-5 shadow"
                        >
                            <h2 className="text-xl font-bold">
                                {code.codePromo}
                            </h2>
                            <p>Réduction : {code.reduction}%</p>
                            <p>Date d'expiration : {code.dateExpiration}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
