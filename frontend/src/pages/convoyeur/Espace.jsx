
import { Link } from "react-router-dom";

export default function Espace() {
  return (
    <div className="min-h-screen bg-ink px-4 py-12">
      <div className="max-w-6xl mx-auto">

        <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
          Espace professionnel
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-silver">
          Espace Convoyeur
        </h1>

        <p className="text-mute mt-3 mb-10">
          Bienvenue dans votre espace professionnel.
          Consultez et gérez vos livraisons.
        </p>

        <div className="max-w-xl bg-panel border border-edge rounded-2xl p-7 hover:border-neon transition">

          <div className="w-14 h-14 rounded-xl bg-neon/10 flex items-center justify-center mb-5">
            <span className="text-3xl">🚚</span>
          </div>

          <h2 className="text-xl font-bold text-silver mb-3">
            Mes livraisons
          </h2>

          <p className="text-mute mb-6">
            Consultez les livraisons qui vous sont affectées
            et mettez à jour leur statut.
          </p>

          <Link
            to="/convoyeur/livraisons"
            className="inline-block bg-neon text-ink font-bold px-5 py-3 rounded-lg hover:bg-cyan-300 transition"
          >
            Consulter mes livraisons →
          </Link>

        </div>
      </div>
    </div>
  );
}
