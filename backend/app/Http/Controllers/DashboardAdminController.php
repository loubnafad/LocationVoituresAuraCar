<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class DashboardAdminController extends Controller
{
    public function stats()
    {
        // Nombre de voitures par statut
        $parStatut = DB::table('voiture')
            ->select('StatutVoiture', DB::raw('COUNT(*) as n'))
            ->groupBy('StatutVoiture')
            ->pluck('n', 'StatutVoiture');

        $voitures = ['total' => (int) $parStatut->sum()];
        foreach (['Disponible', 'Reservee', 'En_Location', 'En_Maintenance', 'Indisponible'] as $s) {
            $voitures[$s] = (int) ($parStatut[$s] ?? 0);
        }

        // Revenus du mois : réservations confirmées qui commencent ce mois-ci
        $debut = now()->startOfMonth()->toDateString();
        $fin   = now()->endOfMonth()->toDateString();

        $dernieres = DB::table('reservation')
            ->join('utilisateur', 'utilisateur.id', '=', 'reservation.id_client')
            ->join('voiture', 'voiture.id', '=', 'reservation.id_voiture')
            ->select(
                'reservation.id', 'reservation.dateDebut', 'reservation.dateFin',
                'reservation.montantTotal', 'reservation.statutReservation',
                'utilisateur.nom', 'utilisateur.prenom', 'voiture.marque', 'voiture.modele'
            )
            ->orderByDesc('reservation.id')
            ->limit(5)
            ->get();

        return response()->json([
            'voitures'                => $voitures,
            'reservations_en_attente' => DB::table('reservation')->where('statutReservation', 'En_Attente')->count(),
            'revenus_mois'            => (float) DB::table('reservation')
                ->where('statutReservation', 'Confirmee')
                ->whereBetween('dateDebut', [$debut, $fin])
                ->sum('montantTotal'),
            'clients'                 => DB::table('utilisateur')->where('role', 'client')->count(),
            'convoyeurs'              => DB::table('utilisateur')->where('role', 'convoyeur')->count(),
            'candidatures_en_attente' => DB::table('candidature')->where('statut_candidature', 'En_Attente')->count(),
            'dernieres_reservations'  => $dernieres,
        ]);
    }
}