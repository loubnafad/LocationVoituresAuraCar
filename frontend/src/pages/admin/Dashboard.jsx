import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const DEMO = {
    total_voitures: 24,
    disponibles: 15,
    louees: 7,
    maintenance: 2,
    reservations_en_cours: 7,
    clients: 138,
    revenus_mois: 86400,
    dernieres_reservations: [
        { id: 1, client: 'Youssef Benali', voiture: 'Range Rover Sport', debut: '2026-12-18', fin: '2026-12-22', total: 4800, statut: 'en_cours' },
        { id: 2, client: 'Sara El Idrissi', voiture: 'Dacia Logan', debut: '2026-12-19', fin: '2026-12-21', total: 600, statut: 'confirmee' },
        { id: 3, client: 'Omar Alaoui', voiture: 'Peugeot 308', debut: '2026-12-15', fin: '2026-12-17', total: 900, statut: 'terminee' },
        { id: 4, client: 'Nadia Tazi', voiture: 'Mercedes Classe C', debut: '2026-12-20', fin: '2026-12-25', total: 3750, statut: 'en_attente' },
    ],
};

const RES_STYLE = {
    en_cours: 'bg-cyan-400/10 text-cyan-300 border border-cyan-400/30',
    confirmee: 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/30',
    terminee: 'bg-white/5 text-gray-300 border border-white/15',
    en_attente: 'bg-yellow-400/10 text-yellow-300 border border-yellow-400/30',
    annulee: 'bg-red-400/10 text-red-300 border border-red-400/30',
};

function StatCard({ icon, label, value, hint }) {
    return (
        <div className="bg-[#101823] border border-white/10 rounded-2xl p-5 shadow-xl hover:border-cyan-400/40 transition">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">{label}</p>
                <span className="w-10 h-10 flex items-center justify-center rounded-full bg-cyan-400/10 border border-cyan-400/30 text-lg">
                    {icon}
                </span>
            </div>
            <p className="text-3xl font-bold mt-3">{value}</p>
            {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
        </div>
    );
}

function Bar({ label, value, total, color }) {
    const pct = total ? Math.round((value / total) * 100) : 0;
    return (
        <div>
            <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300">{label}</span>
                <span className="text-gray-400">{value} ({pct}%)</span>
            </div>
            <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const { data } = await getStats();
                setStats(data);
            } catch {
                setStats(DEMO); // données de démo si l'API n'est pas encore prête
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading || !stats) {
        return <div className="p-6 text-gray-400">Chargement...</div>;
    }

    return (
        <div className="p-6 space-y-6">

            {/* En-tête */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="inline-block text-xs font-semibold text-cyan-400 border border-cyan-400/60 rounded-full px-4 py-1 mb-2">
                        Vue d'ensemble
                    </span>
                    <h1 className="text-3xl font-bold">
                        Tableau de <span className="text-cyan-400">bord</span>
                    </h1>
                </div>
               <div className="flex flex-wrap gap-3">
    <Link
        to="/admin/voitures"
        className="bg-cyan-400 hover:bg-cyan-300 text-[#0B1017] font-bold px-6 py-2.5 rounded-full transition"
    >
        + Ajouter une voiture
    </Link>
    <Link
    to="/admin/candidatures"
    className="bg-yellow-400 hover:bg-yellow-300 text-[#0B1017] font-bold px-6 py-2.5 rounded-full transition"
>
    Gestion des candidatures
</Link>

    <Link
        to="/admin/livraisons"
        className="bg-emerald-400 hover:bg-emerald-300 text-[#0B1017] font-bold px-6 py-2.5 rounded-full transition"
    >
        Gestion des livraisons
    </Link>
    <Link
    to="/admin/codes-promo"
    className="bg-purple-400 hover:bg-purple-300 text-[#0B1017] font-bold px-6 py-2.5 rounded-full transition"
>
    Gestion des codes promo
</Link>
</div>
            </div>

            {/* Cartes de stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard icon="🚗" label="Total voitures" value={stats.total_voitures} hint={`${stats.disponibles} disponibles`} />
                <StatCard icon="📅" label="Réservations en cours" value={stats.reservations_en_cours} />
                <StatCard icon="👥" label="Clients" value={stats.clients} />
                <StatCard
                    icon="💰"
                    label="Revenus du mois"
                    value={`${Number(stats.revenus_mois).toLocaleString('fr-FR')} DH`}
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* État de la flotte */}
                <div className="bg-[#101823] border border-white/10 rounded-2xl p-6 shadow-xl">
                    <h2 className="text-xl font-bold mb-5">
                        État de la <span className="text-cyan-400">flotte</span>
                    </h2>
                    <div className="space-y-5">
                        <Bar label="Disponibles" value={stats.disponibles} total={stats.total_voitures} color="bg-emerald-400" />
                        <Bar label="Louées" value={stats.louees} total={stats.total_voitures} color="bg-cyan-400" />
                        <Bar label="En maintenance" value={stats.maintenance} total={stats.total_voitures} color="bg-red-400" />
                    </div>
                </div>

                {/* Dernières réservations */}
                <div className="xl:col-span-2 bg-[#101823] border border-white/10 rounded-2xl shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between p-6 pb-4">
                        <h2 className="text-xl font-bold">
                            Dernières <span className="text-cyan-400">réservations</span>
                        </h2>
                        <Link to="/admin/reservations" className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline">
                            Tout voir →
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-white/5 text-left text-gray-300">
                                <tr>
                                    {['Client', 'Voiture', 'Période', 'Total', 'Statut'].map((h) => (
                                        <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {stats.dernieres_reservations.length === 0 && (
                                    <tr><td colSpan="5" className="p-6 text-center text-gray-500">Aucune réservation</td></tr>
                                )}
                                {stats.dernieres_reservations.map((r) => (
                                    <tr key={r.id} className="border-t border-white/10 hover:bg-white/5 transition">
                                        <td className="px-4 py-3 font-medium">{r.client}</td>
                                        <td className="px-4 py-3 text-gray-300">{r.voiture}</td>
                                        <td className="px-4 py-3 text-gray-400">{r.debut} → {r.fin}</td>
                                        <td className="px-4 py-3 text-cyan-400 font-semibold">{r.total} DH</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-3 py-1 rounded-full text-xs ${RES_STYLE[r.statut] ?? RES_STYLE.terminee}`}>
                                                {r.statut.replace('_', ' ')}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}