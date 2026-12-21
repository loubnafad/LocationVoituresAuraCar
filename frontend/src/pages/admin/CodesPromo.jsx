
import { useEffect, useState } from "react";
import api from "../../services/api";

function CodesPromo() {
  const [codes, setCodes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [formulaire, setFormulaire] = useState({
    codePromo: "",
    reduction: "",
    dateExpiration: "",
  });

  const chargerCodes = async () => {
    try {
      const response = await api.get("/codes-promo");
      setCodes(response.data);
      setErreur("");
    } catch (error) {
      setErreur("Impossible de charger les codes promo.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerCodes();
  }, []);

  const changerChamp = (e) => {
    setFormulaire({
      ...formulaire,
      [e.target.name]: e.target.value,
    });
  };

  const ajouterCode = async (e) => {
    e.preventDefault();
    setMessage("");
    setErreur("");

    try {
      const response = await api.post("/admin/codes-promo", formulaire);

      setMessage(response.data.message || "Code promo créé avec succès.");

      setFormulaire({
        codePromo: "",
        reduction: "",
        dateExpiration: "",
      });

      await chargerCodes();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Erreur lors de la création du code promo."
      );
    }
  };

  const desactiverCode = async (id) => {
    if (!window.confirm("Voulez-vous désactiver ce code promo ?")) {
      return;
    }

    try {
      const response = await api.delete(`/admin/codes-promo/${id}`);

      setMessage(response.data.message || "Code promo désactivé.");
      await chargerCodes();
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        "Erreur lors de la désactivation."
      );
    }
  };

  if (chargement) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="text-neon font-semibold">
          Chargement des codes promo...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <p className="text-neon uppercase tracking-widest text-sm font-semibold mb-2">
            Espace administration
          </p>

          <h1 className="text-3xl font-bold text-silver">
            Gestion des codes promo
          </h1>

          <p className="text-mute mt-2">
            Créez et gérez les offres promotionnelles AuraCar.
          </p>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400">
            {message}
          </div>
        )}

        {erreur && (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {erreur}
          </div>
        )}

        <div className="bg-panel border border-edge rounded-2xl p-6 md:p-8 mb-8">
          <h2 className="text-xl font-bold text-silver mb-6">
            Ajouter un code promo
          </h2>

          <form onSubmit={ajouterCode} className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div>
              <label className="block text-silver font-medium mb-2">
                Code promo
              </label>

              <input
                type="text"
                name="codePromo"
                value={formulaire.codePromo}
                onChange={changerChamp}
                placeholder="Ex : AURACAR20"
                required
                className="w-full bg-ink border border-edge rounded-lg p-3 text-silver focus:outline-none focus:border-neon"
              />
            </div>

            <div>
              <label className="block text-silver font-medium mb-2">
                Réduction (%)
              </label>

              <input
                type="number"
                name="reduction"
                value={formulaire.reduction}
                onChange={changerChamp}
                min="0.01"
                max="100"
                step="0.01"
                placeholder="20"
                required
                className="w-full bg-ink border border-edge rounded-lg p-3 text-silver focus:outline-none focus:border-neon"
              />
            </div>

            <div>
              <label className="block text-silver font-medium mb-2">
                Date d'expiration
              </label>

              <input
                type="date"
                name="dateExpiration"
                value={formulaire.dateExpiration}
                onChange={changerChamp}
                min={new Date().toISOString().split("T")[0]}
                required
                className="w-full bg-ink border border-edge rounded-lg p-3 text-silver focus:outline-none focus:border-neon"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="bg-neon text-ink font-bold px-6 py-3 rounded-lg hover:bg-cyan-300 transition"
              >
                + Créer le code promo
              </button>
            </div>

          </form>
        </div>

        <div className="bg-panel border border-edge rounded-2xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <h2 className="text-xl font-bold text-silver">
              Codes promo actifs
            </h2>

            <span className="text-neon font-semibold">
              {codes.length} code(s)
            </span>
          </div>

          {codes.length === 0 ? (
            <p className="text-mute text-center py-8">
              Aucun code promo actif.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-ink text-mute text-sm">
                  <tr>
                    <th className="p-4">Code</th>
                    <th className="p-4">Réduction</th>
                    <th className="p-4">Date expiration</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {codes.map((code) => (
                    <tr
                      key={code.id}
                      className="border-t border-edge text-silver hover:bg-ink/50 transition"
                    >
                      <td className="p-4 font-bold text-neon">
                        {code.codePromo}
                      </td>

                      <td className="p-4">
                        {code.reduction}%
                      </td>

                      <td className="p-4">
                        {code.dateExpiration}
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => desactiverCode(code.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-500 transition"
                        >
                          Désactiver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default CodesPromo;
