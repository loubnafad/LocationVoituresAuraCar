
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

    if (erreur) return <p>{erreur}</p>;
    if (points === null) return <p>Chargement...</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Mes points de fidélité</h1>
            <p className="text-xl">
                Points disponibles : {points.points ?? points.points_fidelite ?? 0}
            </p>
        </div>
    );
}
