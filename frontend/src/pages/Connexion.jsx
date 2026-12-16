
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Redirection selon le rôle de l'utilisateur
const ESPACES = {
  admin: "/admin",
  client: "/client",
  co_admin: "/co-admin",
  convoyeur: "/convoyeur"
};

export default function Connexion() {

  // Récupérer la fonction login depuis AuthContext
  const { login } = useAuth();

  // Permet de naviguer vers une autre page
  const navigate = useNavigate();

  // États des champs du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // États pour les erreurs et le chargement
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  // Fonction de connexion
  const handleSubmit = async (e) => {

    // Empêcher le rechargement de la page
    e.preventDefault();

    // Réinitialiser l'erreur
    setErreur("");

    // Activer le chargement
    setLoading(true);

    try {

      // Appeler la fonction login de AuthContext
      const user = await login(email, password);

      // Récupérer la page correspondant au rôle
      const destination = ESPACES[user.role];

      // Rediriger l'utilisateur selon son rôle
      if (destination) {
        navigate(destination, { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (error) {

      // Afficher le message d'erreur
      setErreur(
        error.response?.data?.message ||
        "Email ou mot de passe incorrect"
      );

    } finally {

      // Désactiver le chargement
      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-[#F5EFE6] p-4">

      <div className="w-full max-w-md bg-[#FFF9F2] rounded-2xl shadow-xl overflow-hidden">

        {/* Header AuraCar */}
        <div className="bg-[#171717] text-center py-8 px-6">

          <h1 className="text-3xl font-bold text-[#F5EFE6] tracking-wider">
            AURA<span className="text-[#E87532]">CAR</span>
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Votre voyage commence ici
          </p>

        </div>

        {/* Formulaire de connexion */}
        <div className="p-8">

          <h2 className="text-2xl font-bold text-[#171717] mb-2">
            Bienvenue !
          </h2>

          <p className="text-gray-500 text-sm mb-6">
            Connectez-vous à votre compte
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Champ Email */}
            <div>

              <label className="block text-sm font-semibold text-[#171717] mb-2">
                Adresse email
              </label>

              <input
                type="email"
                placeholder="exemple@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#DED3C5] rounded-xl px-4 py-3 text-[#171717] outline-none transition focus:border-[#E87532] focus:ring-2 focus:ring-[#E87532]/20"
                required
              />

            </div>

            {/* Champ Mot de passe */}
            <div>

              <label className="block text-sm font-semibold text-[#171717] mb-2">
                Mot de passe
              </label>

              <input
                type="password"
                placeholder="Votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-[#DED3C5] rounded-xl px-4 py-3 text-[#171717] outline-none transition focus:border-[#E87532] focus:ring-2 focus:ring-[#E87532]/20"
                required
              />

            </div>

            {/* Message d'erreur */}
            {erreur && (

              <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                {erreur}
              </p>

            )}

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E87532] hover:bg-[#D45F20] text-white font-bold rounded-xl py-3 transition duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>

          </form>

          {/* Lien vers inscription */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Vous n'avez pas de compte ?

            <Link
              to="/register"
              className="ml-1 font-semibold text-[#E87532] hover:text-[#D45F20] transition"
            >
              Créer un compte
            </Link>
          </p>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-8">
            © 2026 AuraCar - Tous droits réservés
          </p>

        </div>

      </div>

    </div>
  );
}
