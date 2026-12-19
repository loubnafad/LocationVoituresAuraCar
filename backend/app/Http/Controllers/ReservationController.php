<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Reservation;
use App\Models\Voiture;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class ReservationController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => 'required|string|max:50',
            'prenom' => 'required|string|max:50',
            'email' => 'required|email|max:100',
            'telephone' => 'required|string|max:20',
            'id_voiture' => 'required|integer',
            'dateDebut' => 'required|date|after_or_equal:today',
            'dateFin' => 'required|date|after:dateDebut',
            'villeLivraison' => 'required|string|max:100',
            'adresseLivraison' => 'required|string|max:255',
            'dateLivraison' => 'required|date',
            'payerAcompte' => 'required|boolean',
        ]);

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

        $montantTotal = $nombreJours * $voiture->prixParJour;

        $reservation = DB::transaction(function () use ($validated, $montantTotal) {

            $client = User::firstOrCreate(
                ['email' => $validated['email']],
                [
                    'nom' => $validated['nom'],
                    'prenom' => $validated['prenom'],
                    'telephone' => $validated['telephone'],
                    'role' => 'visiteur',
                    'statut_compte' => 'En_Attente',
                ]
            );

            $reservation = Reservation::create([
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

            return $reservation;
        });

        return response()->json([
            'message' => 'Réservation enregistrée avec succès.',
            'reservation' => $reservation
        ], 201);
    }
}