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
  {
    titre: "Codes promo",
    description: "Créer, consulter et désactiver les codes promotionnels.",
    lien: "/co-admin/codes-promo",
    icon: "🎟️",
  },
];

export default function Espace() {
  return (
    <div className="min-h-screen bg-[#0B1017] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <p className="text-cyan-400 font-semibold mb-2">
          ESPACE DE GESTION
        </p>

        <h1 className="text-3xl md:text-4xl font-bold">
          Bonjour, <span className="text-cyan-400">Agent AuraCar</span>
        </h1>

        <p className="text-gray-400 mt-3 mb-10">
          Gérez les candidatures, les livraisons et les codes promotionnels.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {menus.map((menu) => (
            <div
              key={menu.lien}
              className="bg-[#101823] border border-white/10 rounded-2xl p-6 hover:border-cyan-400 transition"
            >
              <div className="text-4xl mb-5">{menu.icon}</div>

              <h2 className="text-xl font-bold mb-3">
                {menu.titre}
              </h2>

              <p className="text-gray-400 text-sm mb-6">
                {menu.description}
              </p>

              <Link
                to={menu.lien}
                className="inline-block bg-cyan-400 text-[#0B1017] font-bold px-5 py-2 rounded-full hover:bg-cyan-300 transition"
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
