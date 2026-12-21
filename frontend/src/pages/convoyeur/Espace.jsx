
import { Link } from "react-router-dom";

export default function Espace() {
    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Espace Convoyeur
                </h1>
                <p className="text-gray-500 mt-2">
                    Bienvenue dans votre espace professionnel.
                    Consultez et gérez vos livraisons.
                </p>
            </div>

            <div className="max-w-md border rounded-xl shadow p-6">
                <div className="text-4xl mb-3">🚚</div>

                <h2 className="text-xl font-bold mb-3">
                    Mes livraisons
                </h2>

                <p className="mb-5 text-gray-600">
                    Consultez les livraisons qui vous sont affectées
                    et mettez à jour leur statut.
                </p>

                <Link
                    to="/convoyeur/livraisons"
                    className="inline-block bg-cyan-500 hover:bg-cyan-600 text-white px-5 py-2 rounded-lg"
                >
                    Consulter mes livraisons
                </Link>
            </div>
        </div>
    );
}
