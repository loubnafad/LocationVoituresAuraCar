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
        // Vérifier si un client est connecté
        $clientConnecte = Auth::guard('sanctum')->user();

        // Validation selon le type de client
        $rules = [
            'id_voiture' => 'required|integer',
            'dateDebut' => 'required|date|after_or_equal:today',
            'dateFin' => 'required|date|after:dateDebut',
            'villeLivraison' => 'required|string|max:100',
            'adresseLivraison' => 'required|string|max:255',
            'dateLivraison' => 'required|date',
            'payerAcompte' => 'required|boolean',
        ];

        // Les informations personnelles sont obligatoires pour un visiteur
        if (!$clientConnecte) {
            $rules['nom'] = 'required|string|max:50';
            $rules['prenom'] = 'required|string|max:50';
            $rules['email'] = 'required|email|max:100';
            $rules['telephone'] = 'required|string|max:20';
        }

        $validated = $request->validate($rules);

        // Seuls les clients ayant un compte client peuvent profiter de la réduction
        if ($clientConnecte && $clientConnecte->role !== 'client') {
            return response()->json([
                'message' => 'Seuls les clients peuvent effectuer une réservation avec leur compte.'
            ], 403);
        }

        // Vérifier l'existence de la voiture
        $voiture = Voiture::find($validated['id_voiture']);

        if (!$voiture) {
            return response()->json([
                'message' => 'Voiture introuvable.'
            ], 404);
        }

        // Vérifier la disponibilité de la voiture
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

        // Calculer le nombre de jours
        $nombreJours = Carbon::parse($validated['dateDebut'])
            ->diffInDays(Carbon::parse($validated['dateFin']));

        // Calculer le prix initial
        $montantInitial = round(
            $nombreJours * (float) $voiture->prixParJour,
            2
        );

        // Appliquer une réduction de 5 % aux clients connectés
        $tauxReduction = $clientConnecte ? 0.05 : 0;

        $montantReduction = round(
            $montantInitial * $tauxReduction,
            2
        );

        $montantTotal = round(
            $montantInitial - $montantReduction,
            2
        );

        // Créer la réservation dans une transaction
        $reservation = DB::transaction(function () use (
            $validated,
            $clientConnecte,
            $montantTotal
        ) {

            // Cas 1 : client connecté
            if ($clientConnecte) {
                $client = $clientConnecte;
            }

            // Cas 2 : visiteur sans compte
            else {
                $client = User::where('email', $validated['email'])->first();

                // Ne pas rattacher une réservation anonyme à un compte existant
                if ($client && $client->role !== 'visiteur') {
                    throw new \RuntimeException(
                        'Cette adresse email possède déjà un compte. Veuillez vous connecter.'
                    );
                }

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

            // Enregistrer la réservation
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

        // Réponse JSON
        return response()->json([
            'message' => 'Réservation enregistrée avec succès.',
            'reservation' => $reservation,
            'montantInitial' => $montantInitial,
            'tauxReduction' => $tauxReduction * 100,
            'montantReduction' => $montantReduction,
            'montantFinal' => $montantTotal,
        ], 201);
    }
}
