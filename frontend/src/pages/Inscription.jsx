import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const INPUT =
    'w-full bg-[#0B1017] border border-white/15 rounded-full px-5 py-3 text-white placeholder-gray-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20';

function Field({ label, name, type = 'text', placeholder, form, onChange, errors, required = true }) {
    return (
        <div>
            <label className="block text-sm font-semibold text-gray-200 mb-2">{label}</label>
            <input
                type={type}
                name={name}
                value={form[name]}
                onChange={onChange}
                placeholder={placeholder}
                className={INPUT}
                required={required}
            />
            {errors[name] && <p className="text-red-400 text-xs mt-1 ml-2">{errors[name][0]}</p>}
        </div>
    );
}

export default function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        password: '',
        password_confirmation: '',
    });
    const [errors, setErrors] = useState({});
    const [erreur, setErreur] = useState('');
    const [loading, setLoading] = useState(false);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErreur('');
        setErrors({});

        if (form.password !== form.password_confirmation) {
            setErrors({ password_confirmation: ['Les mots de passe ne correspondent pas.'] });
            return;
        }

        setLoading(true);
        try {
            const data = await register(form);
            // Le serveur renvoie un token : l'utilisateur est déjà connecté
            navigate(data.token ? '/' : '/connexion');
        } catch (err) {
            console.error('Register error:', err.response?.status, err.response?.data || err.message);
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors || {});
                setErreur(err.response.data.message || 'Veuillez corriger les champs indiqués.');
            } else {
                setErreur(err.response?.data?.message || 'Impossible de joindre le serveur. Réessayez.');
            }
        } finally {
            setLoading(false);
        }
    };

    const shared = { form, onChange, errors };

    return (
        <div className="relative min-h-screen flex items-center justify-center bg-[#0B1017] p-4 overflow-hidden">

            {/* Lueurs d'ambiance */}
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

                <div className="p-8">

                    <span className="inline-block text-xs font-semibold text-cyan-400 border border-cyan-400/60 rounded-full px-4 py-1.5 mb-4">
                        Rejoignez-nous
                    </span>

                    <h2 className="text-3xl font-bold text-white leading-tight mb-1">
                        Créer un <span className="text-cyan-400">compte</span>
                    </h2>

                    <p className="text-gray-400 text-sm mb-6">
                        Inscrivez-vous pour réserver votre voiture
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Nom" name="nom" placeholder="Votre nom" {...shared} />
                            <Field label="Prénom" name="prenom" placeholder="Votre prénom" {...shared} />
                        </div>

                        <Field label="Adresse email" name="email" type="email" placeholder="exemple@email.com" {...shared} />
                        <Field label="Téléphone (optionnel)" name="telephone" type="tel" placeholder="06 00 00 00 00" required={false} {...shared} />
                        <Field label="Mot de passe" name="password" type="password" placeholder="Minimum 8 caractères" {...shared} />
                        <Field label="Confirmer le mot de passe" name="password_confirmation" type="password" placeholder="Répétez le mot de passe" {...shared} />

                        {/* Message d'erreur */}
                        {erreur && (
                            <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
                                {erreur}
                            </p>
                        )}

                        {/* Bouton */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-cyan-400 hover:bg-cyan-300 text-[#0B1017] font-bold rounded-full py-3 transition duration-300 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-400/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Création...' : 'Créer mon compte →'}
                        </button>

                    </form>

                    {/* Lien vers connexion */}
                    <p className="text-center text-sm text-gray-400 mt-6">
                        Vous avez déjà un compte ?
                        <Link
                            to="/connexion"
                            className="ml-1 font-semibold text-cyan-400 hover:text-cyan-300 transition"
                        >
                            Se connecter
                        </Link>
                    </p>

                    <p className="text-center text-xs text-gray-500 mt-8">
                        © 2026 AuraCar - Tous droits réservés
                    </p>

                </div>
            </div>
        </div>
    );
}