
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
  <div className="relative min-h-screen flex items-center justify-center bg-[#0B1017] p-4 overflow-hidden">

    {/* Lueurs d'ambiance en arrière-plan */}
    <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

    <div className="relative w-full max-w-md bg-[#101823]/90 backdrop-blur border border-white/10 rounded-3xl shadow-2xl shadow-cyan-500/5 overflow-hidden">

      {/* Header AuraCar */}
      <div className="text-center py-8 px-6 border-b border-white/10">

        <h1 className="text-3xl font-bold text-white tracking-wider">
          Aura<span className="text-cyan-400">Car</span>
        </h1>

        <p className="text-[10px] uppercase tracking-[0.3em] text-gray-400 mt-1">
          Location de voitures
        </p>

      </div>

      {/* Formulaire de connexion */}
      <div className="p-8">

        <span className="inline-block text-xs font-semibold text-cyan-400 border border-cyan-400/60 rounded-full px-4 py-1.5 mb-4">
          Votre voyage commence ici
        </span>

        <h2 className="text-3xl font-bold text-white leading-tight mb-1">
          Bienvenue <span className="text-cyan-400">!</span>
        </h2>

        <p className="text-gray-400 text-sm mb-6">
          Connectez-vous à votre compte
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Champ Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-2">
              Adresse email
            </label>
            <input
              type="email"
              placeholder="exemple@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0B1017] border border-white/15 rounded-full px-5 py-3 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              required
            />
          </div>

          {/* Champ Mot de passe */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-2">
              Mot de passe
            </label>
            <input
              type="password"
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0B1017] border border-white/15 rounded-full px-5 py-3 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              required
            />
          </div>

          {/* Message d'erreur */}
          {erreur && (
            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
              {erreur}
            </p>
          )}

          {/* Bouton de connexion */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-400 hover:bg-cyan-300 text-[#0B1017] font-bold rounded-full py-3 transition duration-300 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-400/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Connexion..." : "Se connecter →"}
          </button>

        </form>

        {/* Lien vers inscription */}
        <p className="text-center text-sm text-gray-400 mt-6">
          Vous n'avez pas de compte ?
          <Link
            to="/inscription"
            className="ml-1 font-semibold text-cyan-400 hover:text-cyan-300 transition"
          >
            Créer un compte
          </Link>
        </p>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          © 2026 AuraCar - Tous droits réservés
        </p>

      </div>
    </div>
  </div>
);
}
