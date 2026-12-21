import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const LINKS = [
    { to: '/admin', label: 'Dashboard', icon: '▦', end: true },
    { to: '/admin/voitures', label: 'Voitures', icon: '🚗' },
];

export default function AdminLayout() {
    const navigate = useNavigate();
    const [menu, setMenu] = useState(false);

    const logout = () => {
        localStorage.removeItem('token'); // adapte à ta logique d'auth
        localStorage.removeItem('user');
        navigate('/connexion');
    };

    return (
        <div className="min-h-screen bg-[#0B1017] text-white flex">

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#101823] border-r border-white/10 flex flex-col transition-transform
        ${menu ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div className="py-7 text-center border-b border-white/10">
                    <h1 className="text-2xl font-bold tracking-wider">
                        Aura<span className="text-cyan-400">Car</span>
                    </h1>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-gray-400 mt-1">Espace admin</p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {LINKS.map((l) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.end}
                            onClick={() => setMenu(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-semibold transition
                ${isActive
                                    ? 'bg-cyan-400 text-[#0B1017] shadow-lg shadow-cyan-500/30'
                                    : 'text-gray-300 hover:bg-white/5 hover:text-cyan-400'}`
                            }
                        >
                            <span>{l.icon}</span>
                            {l.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <button
                        onClick={logout}
                        className="w-full border border-red-400/40 text-red-300 hover:bg-red-400/10 rounded-full py-2.5 text-sm font-semibold transition"
                    >
                        Se déconnecter
                    </button>
                </div>
            </aside>

            {/* Fond sombre mobile */}
            {menu && <div onClick={() => setMenu(false)} className="fixed inset-0 bg-black/60 z-30 lg:hidden" />}

            {/* Contenu */}
            <div className="flex-1 min-w-0">
                <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#101823]">
                    <button onClick={() => setMenu(true)} className="text-2xl text-cyan-400">☰</button>
                    <span className="font-bold">Aura<span className="text-cyan-400">Car</span></span>
                    <span />
                </header>
                <Outlet />
            </div>
        </div>
    );
}