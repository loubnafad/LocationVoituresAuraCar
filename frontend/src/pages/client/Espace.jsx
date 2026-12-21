
import { Link } from "react-router-dom";

export default function Espace() {
  return (
    <div className="min-h-screen bg-ink px-4 py-12">
      <div className="max-w-6xl mx-auto">

        <div className="mb-10">
          <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
            Espace personnel
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-silver">
            Bienvenue dans votre espace client
          </h1>

          <p className="text-mute mt-3">
            Gérez votre fidélité et découvrez nos offres promotionnelles AuraCar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Fidélité */}
          <div className="bg-panel border border-edge rounded-2xl p-7 shadow-lg hover:border-neon transition">
            <div className="w-12 h-12 rounded-xl bg-neon/10 flex items-center justify-center mb-5">
              <span className="text-neon text-2xl">★</span>
            </div>

            <h2 className="text-xl font-bold text-silver mb-3">
              Mes points de fidélité
            </h2>

            <p className="text-mute mb-6">
              Consultez votre solde de points et suivez votre fidélité chez AuraCar.
            </p>

            <Link
              to="/client/fidelite"
              className="inline-block bg-neon text-ink font-bold px-5 py-3 rounded-lg hover:bg-cyan-300 transition"
            >
              Consulter mes points →
            </Link>
          </div>

          {/* Codes promo */}
          <div className="bg-panel border border-edge rounded-2xl p-7 shadow-lg hover:border-neon transition">
            <div className="w-12 h-12 rounded-xl bg-neon/10 flex items-center justify-center mb-5">
              <span className="text-neon text-2xl">%</span>
            </div>

            <h2 className="text-xl font-bold text-silver mb-3">
              Codes promo
            </h2>

            <p className="text-mute mb-6">
              Découvrez les réductions et les offres promotionnelles disponibles.
            </p>

            <Link
              to="/client/codes-promo"
              className="inline-block bg-neon text-ink font-bold px-5 py-3 rounded-lg hover:bg-cyan-300 transition"
            >
              Voir les codes promo →
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
