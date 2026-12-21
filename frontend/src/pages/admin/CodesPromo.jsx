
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

  // Charger les codes promo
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

  // Modifier les champs du formulaire
  const changerChamp = (e) => {
    setFormulaire({
      ...formulaire,
      [e.target.name]: e.target.value,
    });
  };

  // Créer un code promo
  const ajouterCode = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await api.post("/admin/codes-promo", formulaire);

      setMessage(response.data.message);

      setFormulaire({
        codePromo: "",
        reduction: "",
        dateExpiration: "",
      });

      chargerCodes();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Erreur lors de la création du code promo."
      );
    }
  };

  // Désactiver un code promo
  const desactiverCode = async (id) => {
    if (!window.confirm("Voulez-vous désactiver ce code promo ?")) {
      return;
    }

    try {
      const response = await api.delete(`/admin/codes-promo/${id}`);
      setMessage(response.data.message);
      chargerCodes();
    } catch (error) {
      setMessage("Erreur lors de la désactivation.");
    }
  };

  if (chargement) {
    return <p>Chargement des codes promo...</p>;
  }

  return (
    <div>
      <h1>Gestion des codes promo</h1>

      <h2>Ajouter un code promo</h2>

      <form onSubmit={ajouterCode}>
        <div>
          <label>Code promo</label>
          <input
            type="text"
            name="codePromo"
            value={formulaire.codePromo}
            onChange={changerChamp}
            required
          />
        </div>

        <div>
          <label>Réduction (%)</label>
          <input
            type="number"
            name="reduction"
            value={formulaire.reduction}
            onChange={changerChamp}
            min="0.01"
            max="100"
            required
          />
        </div>

        <div>
          <label>Date d'expiration</label>
          <input
            type="date"
            name="dateExpiration"
            value={formulaire.dateExpiration}
            onChange={changerChamp}
            min={new Date().toISOString().split("T")[0]}
            required
          />
        </div>

        <button type="submit">Créer le code</button>
      </form>

      {message && <p>{message}</p>}

      <h2>Liste des codes promo actifs</h2>

      {erreur && <p>{erreur}</p>}

      {codes.length === 0 ? (
        <p>Aucun code promo actif.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Réduction</th>
              <th>Date expiration</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {codes.map((code) => (
              <tr key={code.id}>
                <td>{code.codePromo}</td>
                <td>{code.reduction}%</td>
                <td>{code.dateExpiration}</td>
                <td>
                  <button onClick={() => desactiverCode(code.id)}>
                    Désactiver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CodesPromo;
