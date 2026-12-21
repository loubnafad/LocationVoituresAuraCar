
import { Link } from "react-router-dom";

export default function Espace() {
    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Bienvenue dans votre espace client
                </h1>
                <p className="text-gray-500 mt-2">
                    Gérez votre fidélité et découvrez nos offres promotionnelles.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Fidélité */}
                <div className="border rounded-xl p-6 shadow">
                    <h2 className="text-xl font-bold mb-3">
                        Mes points de fidélité
                    </h2>
                    <p className="mb-4">
                        Consultez votre solde de points fidélité.
                    </p>
                    <Link
                        to="/client/fidelite"
                        className="inline-block bg-cyan-500 text-white px-5 py-2 rounded-lg hover:bg-cyan-600"
                    >
                        Consulter mes points
                    </Link>
                </div>

                {/* Codes promo */}
                <div className="border rounded-xl p-6 shadow">
                    <h2 className="text-xl font-bold mb-3">
                        Codes promo
                    </h2>
                    <p className="mb-4">
                        Découvrez les réductions disponibles.
                    </p>
                    <Link
                        to="/client/codes-promo"
                        className="inline-block bg-emerald-500 text-white px-5 py-2 rounded-lg hover:bg-emerald-600"
                    >
                        Voir les codes promo
                    </Link>
                </div>

            </div>
        </div>
    );
}
