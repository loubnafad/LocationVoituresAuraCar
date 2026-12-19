<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Reservation;
use App\Models\Paiement;

class PaiementController extends Controller
{
    // Créer une demande de paiement
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_reservation' => 'required|integer|exists:reservation,id',
            'modePaiement' => 'required|in:par carte,par especes',
        ]);

        $reservation = Reservation::findOrFail(
            $validated['id_reservation']
        );

        // Vérifier que le client connecté possède cette réservation
        if (
            Auth::user()->role !== 'client' ||
            $reservation->id_client != Auth::id()
        ) {
            return response()->json([
                'message' => 'Vous ne pouvez pas payer cette réservation.'
            ], 403);
        }

        if ($reservation->statutReservation !== 'En_Attente') {
            return response()->json([
                'message' => 'Cette réservation ne peut pas être payée.'
            ], 409);
        }

        // Vérifier qu'un acompte n'a pas déjà été payé
        if ($reservation->montantAcompte > 0) {
            return response()->json([
                'message' => 'Un acompte a déjà été payé pour cette réservation.'
            ], 409);
        }

        // Calculer l'acompte de 50 %
        $montantAcompte = round(
            $reservation->montantTotal * 0.5,
            2
        );

        $paiement = DB::transaction(function () use (
            $reservation,
            $validated,
            $montantAcompte
        ) {
            return Paiement::create([
                'id_reservation' => $reservation->id,
                'montant' => $montantAcompte,
                'modePaiement' => $validated['modePaiement'],
                'referenceCMI' => null,
                'statutPaiement' => 'En_Attente',
            ]);
        });

        return response()->json([
            'message' => 'Demande de paiement enregistrée. En attente de validation.',
            'paiement' => $paiement,
        ], 201);
    }

    // Confirmer un paiement (validation administrative)
    public function confirmer($id)
    {
        $resultat = DB::transaction(function () use ($id) {

            $paiement = Paiement::where('id', $id)
                ->lockForUpdate()
                ->first();

            if (!$paiement) {
                return ['error' => 'Paiement introuvable.', 'status' => 404];
            }

            if ($paiement->statutPaiement !== 'En_Attente') {
                return [
                    'error' => 'Ce paiement a déjà été traité.',
                    'status' => 409
                ];
            }

            $reservation = Reservation::where('id', $paiement->id_reservation)
                ->lockForUpdate()
                ->first();

            if (!$reservation ||
                $reservation->statutReservation !== 'En_Attente') {
                return [
                    'error' => 'Cette réservation ne peut pas être confirmée.',
                    'status' => 409
                ];
            }

            // Enregistrer le paiement accepté
            $paiement->update([
                'statutPaiement' => 'Accepte',
            ]);

            // Mettre à jour les montants de la réservation
            $reservation->update([
                'montantAcompte' => $paiement->montant,
                'montantRestant' => max(
                    0,
                    $reservation->montantTotal - $paiement->montant
                ),
                'statutReservation' => 'Confirmee',
            ]);

            return ['paiement' => $paiement, 'reservation' => $reservation];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error']
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Paiement accepté et réservation confirmée.',
            'paiement' => $resultat['paiement'],
            'reservation' => $resultat['reservation'],
        ], 200);
    }

    // Refuser un paiement (validation administrative)
    public function refuser($id)
    {
        $paiement = Paiement::find($id);

        if (!$paiement) {
            return response()->json([
                'message' => 'Paiement introuvable.'
            ], 404);
        }

        if ($paiement->statutPaiement !== 'En_Attente') {
            return response()->json([
                'message' => 'Ce paiement a déjà été traité.'
            ], 409);
        }

        $paiement->update([
            'statutPaiement' => 'Refuse',
        ]);

        // La réservation reste En_Attente
        return response()->json([
            'message' => 'Paiement refusé. La réservation reste en attente.',
            'paiement' => $paiement,
        ], 200);
    }
}
