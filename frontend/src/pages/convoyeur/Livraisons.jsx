
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

            setMessage(response.data.message);
            await chargerLivraisons();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Erreur lors de la modification du statut."
            );
        }
    };

    if (chargement) {
        return <p className="p-6">Chargement des livraisons...</p>;
    }

    if (erreur) {
        return <p className="p-6 text-red-500">{erreur}</p>;
    }

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-3xl font-bold">
                Mes livraisons
            </h1>

            {message && (
                <p className="bg-green-100 text-green-800 p-3 rounded-lg">
                    {message}
                </p>
            )}

            {livraisons.length === 0 ? (
                <p>Aucune livraison ne vous est affectée.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-100 text-left">
                                <th className="p-3">ID</th>
                                <th className="p-3">Réservation</th>
                                <th className="p-3">Statut</th>
                                <th className="p-3">Modifier le statut</th>
                            </tr>
                        </thead>

                        <tbody>
                            {livraisons.map((livraison) => (
                                <tr key={livraison.id} className="border-b">
                                    <td className="p-3">{livraison.id}</td>
                                    <td className="p-3">
                                        {livraison.id_reservation}
                                    </td>
                                    <td className="p-3">
                                        {livraison.statutLivraison}
                                    </td>
                                    <td className="p-3">
                                        <select
                                            value={livraison.statutLivraison}
                                            onChange={(e) =>
                                                changerStatut(
                                                    livraison.id,
                                                    e.target.value
                                                )
                                            }
                                            className="border rounded-lg p-2"
                                        >
                                            <option value="En_Cours">
                                                En cours
                                            </option>
                                            <option value="Livree">
                                                Livrée
                                            </option>
                                            <option value="Annulee">
                                                Annulée
                                            </option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
