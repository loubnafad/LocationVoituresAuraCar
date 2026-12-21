
import { useState } from "react";
import api from "../services/api";

export default function Candidature() {
  const [permis, setPermis] = useState(null);
  const [experience, setExperience] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const envoyerCandidature = async (e) => {
    e.preventDefault();
    setMessage("");
    setErreur("");

    if (!permis) {
      setErreur("Veuillez joindre votre permis de conduire.");
      return;
    }

    const formData = new FormData();
    formData.append("copie_permis", permis);
    formData.append("experience", experience);

    try {
      setChargement(true);

      const response = await api.post("/candidatures", formData);

      setMessage(response.data.message);
      setPermis(null);
      setExperience("");
      e.target.reset();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Une erreur est survenue lors de l'envoi."
      );
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="bg-ink min-h-[65vh] px-4 py-12">
      <div className="max-w-2xl mx-auto">

        <div className="text-center mb-8">
          <p className="text-neon font-semibold uppercase tracking-widest text-sm mb-3">
            Rejoignez notre équipe
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-silver mb-3">
            Devenir <span className="text-neon">convoyeur</span>
          </h1>

          <p className="text-mute">
            Remplissez le formulaire pour rejoindre l'équipe AuraCar.
          </p>
        </div>

        <div className="bg-panel border border-edge rounded-2xl p-6 md:p-8 shadow-xl">

          {message && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-4 mb-5">
              {message}
            </div>
          )}

          {erreur && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-5">
              {erreur}
            </div>
          )}

          <form onSubmit={envoyerCandidature} className="space-y-6">

            <div>
              <label className="block text-silver font-semibold mb-2">
                Copie de votre permis de conduire
              </label>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                required
                onChange={(e) => setPermis(e.target.files[0])}
                className="w-full bg-ink border border-edge rounded-lg p-3 text-mute file:bg-neon file:text-ink file:font-semibold file:border-0 file:rounded-md file:px-4 file:py-2 file:mr-4 cursor-pointer focus:outline-none focus:border-neon"
              />

              <p className="text-mute text-sm mt-2">
                Formats acceptés : PDF, JPG, JPEG, PNG. Maximum 5 Mo.
              </p>
            </div>

            <div>
              <label className="block text-silver font-semibold mb-2">
                Votre expérience
                <span className="text-mute font-normal"> (facultatif)</span>
              </label>

              <textarea
                rows="5"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Décrivez votre expérience de conduite..."
                className="w-full bg-ink border border-edge rounded-lg p-4 text-silver placeholder:text-mute resize-none focus:outline-none focus:border-neon"
              />
            </div>

            <button
              type="submit"
              disabled={chargement}
              className="w-full bg-neon text-ink font-bold py-3 rounded-lg hover:bg-cyan-300 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {chargement ? "Envoi en cours..." : "Envoyer ma candidature"}
            </button>

          </form>
        </div>

        <p className="text-center text-mute text-sm mt-5">
          Votre candidature sera examinée par notre équipe.
        </p>

      </div>
    </div>
  );
}
