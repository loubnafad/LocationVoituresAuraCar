import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ESPACES = { admin: "/admin", client: "/client", co_admin: "/co-admin", convoyeur: "/convoyeur" };

export default function Connexion() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      navigate(ESPACES[user.role] || "/");
    } catch {
      setErreur("Email ou mot de passe incorrect");
    }
  };

  return (
    <div className="max-w-sm mx-auto">
      <h1>Connexion</h1>
      <input type="email" placeholder="Email" value={email}
             onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Mot de passe" value={password}
             onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleSubmit}>Se connecter</button>
      {erreur && <p>{erreur}</p>}
    </div>
  );
}
