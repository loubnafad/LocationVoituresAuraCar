
import { Link } from "react-router-dom";

const menus = [
  {
    titre: "Candidatures",
    description: "Consulter, accepter ou refuser les candidatures des convoyeurs.",
    lien: "/co-admin/candidatures",
    icon: "📋",
  },
  {
    titre: "Livraisons",
    description: "Consulter les livraisons et affecter les convoyeurs.",
    lien: "/co-admin/livraisons",
    icon: "🚚",
  },
];

export default function Espace() {
  return (
    <div className="min-h-screen bg-ink text-silver px-4 py-12">
      <div className="max-w-6xl mx-auto">

        <p className="text-neon font-semibold tracking-widest text-sm mb-2">
          ESPACE DE GESTION
        </p>

        <h1 className="text-3xl md:text-4xl font-bold">
          Bonjour, <span className="text-neon">Agent AuraCar</span>
        </h1>

        <p className="text-mute mt-3 mb-10">
          Gérez les candidatures et les livraisons.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {menus.map((menu) => (
            <div
              key={menu.lien}
              className="bg-panel border border-edge rounded-2xl p-7 hover:border-neon transition"
            >
              <div className="text-4xl mb-5">{menu.icon}</div>

              <h2 className="text-xl font-bold mb-3">
                {menu.titre}
              </h2>

              <p className="text-mute text-sm mb-6">
                {menu.description}
              </p>

              <Link
                to={menu.lien}
                className="inline-block bg-neon text-ink font-bold px-5 py-3 rounded-lg hover:bg-cyan-300 transition"
              >
                Accéder →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
