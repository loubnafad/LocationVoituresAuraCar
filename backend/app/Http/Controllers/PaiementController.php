<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\Paiement;
use Illuminate\Support\Facades\DB;

class PaiementController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_reservation' => 'required|integer|exists:reservation,id',
            'modePaiement' => 'required|in:par carte,par especes',
        ]);

        $reservation = Reservation::find($validated['id_reservation']);

        // Vérifier que la réservation est encore en attente
        if ($reservation->statutReservation !== 'En_Attente') {
            return response()->json([
                'message' => 'Cette réservation ne peut pas être payée.'
            ], 409);
        }

        // Calculer l'acompte de 50 %
        $montantAcompte = round($reservation->montantTotal * 0.5, 2);

        // Enregistrer une demande de paiement en attente
        $paiement = DB::transaction(function () use (
            $reservation,
            $validated,
            $montantAcompte
        ) {
            $paiement = Paiement::create([
                'id_reservation' => $reservation->id,
                'montant' => $montantAcompte,
                'modePaiement' => $validated['modePaiement'],
                'referenceCMI' => null,
                'statutPaiement' => 'En_Attente',
            ]);

            return $paiement;
        });

        return response()->json([
            'message' => 'Demande de paiement enregistrée. En attente de confirmation.',
            'paiement' => $paiement,
        ], 201);
    }
}
