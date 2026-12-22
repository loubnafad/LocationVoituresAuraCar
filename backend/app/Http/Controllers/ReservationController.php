<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\User;
use App\Models\Reservation;
use App\Models\Voiture;
use Carbon\Carbon;

class ReservationController extends Controller
{
    public function store(Request $request)
    {
        $clientConnecte = Auth::guard('sanctum')->user();

        $rules = [
            'id_voiture' => 'required|integer',
            'dateDebut' => 'required|date|after_or_equal:today',
            'dateFin' => 'required|date|after:dateDebut',
            'villeLivraison' => 'required|string|max:100',
            'adresseLivraison' => 'required|string|max:255',
            'dateLivraison' => 'required|date',
        ];

        if (!$clientConnecte) {
            $rules['nom'] = 'required|string|max:50';
            $rules['prenom'] = 'required|string|max:50';
            $rules['email'] = 'required|email|max:100';
            $rules['telephone'] = 'required|string|max:20';
        }

        $validated = $request->validate($rules);

        if ($clientConnecte && $clientConnecte->role !== 'client') {
            return response()->json([
                'message' => 'Seuls les clients peuvent effectuer une réservation avec leur compte.'
            ], 403);
        }

        $voiture = Voiture::find($validated['id_voiture']);

        if (!$voiture) {
            return response()->json([
                'message' => 'Voiture introuvable.'
            ], 404);
        }

        $indisponible = Reservation::where('id_voiture', $voiture->id)
            ->whereIn('statutReservation', ['En_Attente', 'Confirmee'])
            ->where('dateDebut', '<', $validated['dateFin'])
            ->where('dateFin', '>', $validated['dateDebut'])
            ->exists();

        if ($indisponible) {
            return response()->json([
                'message' => 'Cette voiture est déjà réservée pour ces dates.'
            ], 409);
        }

        $nombreJours = Carbon::parse($validated['dateDebut'])
            ->diffInDays(Carbon::parse($validated['dateFin']));

        $montantInitial = round(
            $nombreJours * (float) $voiture->prixParJour,
            2
        );

        $tauxReduction = $clientConnecte ? 0.05 : 0;

        $montantReduction = round(
            $montantInitial * $tauxReduction,
            2
        );

        $montantTotal = round(
            $montantInitial - $montantReduction,
            2
        );

        $acompteAPayer = round($montantTotal * 0.50, 2);

        if (!$clientConnecte) {
            $clientExistant = User::where(
                'email',
                $validated['email']
            )->first();

            if ($clientExistant && $clientExistant->role !== 'visiteur') {
                return response()->json([
                    'message' => 'Cette adresse email possède déjà un compte. Veuillez vous connecter.'
                ], 409);
            }
        }

        $reservation = DB::transaction(function () use (
            $validated,
            $clientConnecte,
            $montantTotal
        ) {
            if ($clientConnecte) {
                $client = $clientConnecte;
            } else {
                $client = User::where(
                    'email',
                    $validated['email']
                )->first();

                if (!$client) {
                    $client = User::create([
                        'nom' => $validated['nom'],
                        'prenom' => $validated['prenom'],
                        'email' => $validated['email'],
                        'telephone' => $validated['telephone'],
                        'role' => 'visiteur',
                        'statut_compte' => 'En_Attente',
                    ]);
                } else {
                    $client->update([
                        'nom' => $validated['nom'],
                        'prenom' => $validated['prenom'],
                        'telephone' => $validated['telephone'],
                    ]);
                }
            }

            return Reservation::create([
                'id_client' => $client->id,
                'id_voiture' => $validated['id_voiture'],
                'dateDebut' => $validated['dateDebut'],
                'dateFin' => $validated['dateFin'],
                'montantTotal' => $montantTotal,
                'statutReservation' => 'En_Attente',
                'montantAcompte' => 0,
                'montantRestant' => $montantTotal,
                'codeSerie' => strtoupper(Str::random(10)),
                'villeLivraison' => $validated['villeLivraison'],
                'adresseLivraison' => $validated['adresseLivraison'],
                'dateLivraison' => $validated['dateLivraison'],
            ]);
        });

        return response()->json([
            'message' => 'Demande de réservation enregistrée. Veuillez payer votre acompte de 50 %.',
            'reservation' => $reservation,
            'montantInitial' => $montantInitial,
            'tauxReduction' => $tauxReduction * 100,
            'montantReduction' => $montantReduction,
            'montantFinal' => $montantTotal,
            'acompteAPayer' => $acompteAPayer,
        ], 201);
    }

    // Consulter les réservations du client connecté
    public function index()
    {
        $client = Auth::guard('sanctum')->user();

        if (!$client || $client->role !== 'client') {
            return response()->json([
                'message' => 'Accès réservé aux clients.'
            ], 403);
        }

        $reservations = Reservation::with([
            'voiture',
            'paiements'
        ])
            ->where('id_client', $client->id)
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de vos réservations.',
            'reservations' => $reservations
        ], 200);
    }

    // Consulter toutes les réservations (administrateur)
    public function adminIndex()
    {
        $reservations = Reservation::with([
            'client',
            'voiture',
            'paiements'
        ])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de toutes les réservations.',
            'reservations' => $reservations
        ], 200);
    }
}
