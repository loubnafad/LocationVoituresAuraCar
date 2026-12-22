<?php

namespace App\Http\Controllers;

use App\Models\Voiture;
use App\Models\Reservation;
use App\Models\Paiement;
use App\Models\User;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Statistiques des voitures
        $totalVoitures = Voiture::count();

        $disponibles = Voiture::where(
            'StatutVoiture',
            'Disponible'
        )->count();

        $louees = Voiture::where(
            'StatutVoiture',
            'En_Location'
        )->count();

        $maintenance = Voiture::where(
            'StatutVoiture',
            'LIKE',
            'En_Mai%'
        )->count();

        // 2. Réservations confirmées dont la période comprend aujourd'hui
        $reservationsEnCours = Reservation::where(
            'statutReservation',
            'Confirmee'
        )
            ->whereDate('dateDebut', '<=', now()->toDateString())
            ->whereDate('dateFin', '>=', now()->toDateString())
            ->count();

        // 3. Nombre de clients
        $clients = User::where('role', 'client')->count();

        // 4. Revenus du mois : paiements acceptés uniquement
        $revenusMois = Paiement::where(
            'statutPaiement',
            'Accepte'
        )
            ->whereMonth('datePaiement', now()->month)
            ->whereYear('datePaiement', now()->year)
            ->sum('montant');

        // 5. Quatre dernières réservations
        $dernieresReservations = Reservation::with([
            'client',
            'voiture'
        ])
            ->orderByDesc('id')
            ->limit(4)
            ->get()
            ->map(function ($reservation) {
                return [
                    'id' => $reservation->id,
                    'client' => $reservation->client
                        ? $reservation->client->prenom . ' ' . $reservation->client->nom
                        : 'Client inconnu',
                    'voiture' => $reservation->voiture
                        ? $reservation->voiture->marque . ' ' . $reservation->voiture->modele
                        : 'Voiture inconnue',
                    'debut' => $reservation->dateDebut,
                    'fin' => $reservation->dateFin,
                    'total' => $reservation->montantTotal,
                    'statut' => $reservation->statutReservation,
                ];
            });

        return response()->json([
            'total_voitures' => $totalVoitures,
            'disponibles' => $disponibles,
            'louees' => $louees,
            'maintenance' => $maintenance,
            'reservations_en_cours' => $reservationsEnCours,
            'clients' => $clients,
            'revenus_mois' => $revenusMois,
            'dernieres_reservations' => $dernieresReservations,
        ], 200);
    }
}