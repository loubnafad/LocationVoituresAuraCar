<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Reservation;
use App\Models\Paiement;

class PaiementController extends Controller
{
    public function store(Request $request)
    {
        $clientConnecte = Auth::guard('sanctum')->user();

        $rules = [
            'id_reservation' => 'required|integer|exists:reservation,id',
            'modePaiement' => 'required|in:par carte,par especes',
        ];

        if (!$clientConnecte) {
            $rules['email'] = 'required|email|max:100';
            $rules['codeSerie'] = 'required|string|max:100';
        }

        $validated = $request->validate($rules);

        if ($clientConnecte && $clientConnecte->role !== 'client') {
            return response()->json([
                'message' => 'Seuls les clients peuvent effectuer un paiement avec leur compte.'
            ], 403);
        }

        $resultat = DB::transaction(function () use (
            $validated,
            $clientConnecte
        ) {
            $reservation = Reservation::where(
                'id',
                $validated['id_reservation']
            )
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return [
                    'error' => 'Réservation introuvable.',
                    'status' => 404
                ];
            }

            if ($clientConnecte) {
                if ($reservation->id_client != $clientConnecte->id) {
                    return [
                        'error' => 'Vous ne pouvez pas payer cette réservation.',
                        'status' => 403
                    ];
                }
            } else {
                $visiteur = $reservation->client;

                if (
                    !$visiteur ||
                    $visiteur->role !== 'visiteur' ||
                    $visiteur->email !== $validated['email'] ||
                    $reservation->codeSerie !== $validated['codeSerie']
                ) {
                    return [
                        'error' => 'Email ou code de réservation incorrect.',
                        'status' => 403
                    ];
                }
            }

            if ($reservation->statutReservation !== 'En_Attente') {
                return [
                    'error' => 'Cette réservation ne peut pas être payée.',
                    'status' => 409
                ];
            }

            if ($reservation->montantAcompte > 0) {
                return [
                    'error' => 'Un acompte a déjà été accepté pour cette réservation.',
                    'status' => 409
                ];
            }

            $demandeEnAttente = Paiement::where(
                'id_reservation',
                $reservation->id
            )
                ->where('statutPaiement', 'En_Attente')
                ->exists();

            if ($demandeEnAttente) {
                return [
                    'error' => 'Une demande de paiement est déjà en attente.',
                    'status' => 409
                ];
            }

            $paiementAccepte = Paiement::where(
                'id_reservation',
                $reservation->id
            )
                ->where('statutPaiement', 'Accepte')
                ->exists();

            if ($paiementAccepte) {
                return [
                    'error' => 'Un paiement a déjà été accepté.',
                    'status' => 409
                ];
            }

            $montantAcompte = round(
                $reservation->montantTotal * 0.50,
                2
            );

            $paiement = Paiement::create([
                'id_reservation' => $reservation->id,
                'montant' => $montantAcompte,
                'modePaiement' => $validated['modePaiement'],
                'referenceCMI' => null,
                'statutPaiement' => 'En_Attente',
            ]);

            return [
                'paiement' => $paiement
            ];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error']
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Demande de paiement enregistrée. En attente de validation par l administrateur.',
            'paiement' => $resultat['paiement'],
        ], 201);
    }

    public function confirmer($id)
    {
        $resultat = DB::transaction(function () use ($id) {

            $paiement = Paiement::where('id', $id)
                ->lockForUpdate()
                ->first();

            if (!$paiement) {
                return [
                    'error' => 'Paiement introuvable.',
                    'status' => 404
                ];
            }

            if ($paiement->statutPaiement !== 'En_Attente') {
                return [
                    'error' => 'Ce paiement a déjà été traité.',
                    'status' => 409
                ];
            }

            $reservation = Reservation::where(
                'id',
                $paiement->id_reservation
            )
                ->lockForUpdate()
                ->first();

            if (
                !$reservation ||
                $reservation->statutReservation !== 'En_Attente'
            ) {
                return [
                    'error' => 'Cette réservation ne peut pas être confirmée.',
                    'status' => 409
                ];
            }

            $paiement->update([
                'statutPaiement' => 'Accepte',
            ]);

            $reservation->update([
                'montantAcompte' => $paiement->montant,
                'montantRestant' => max(
                    0,
                    $reservation->montantTotal - $paiement->montant
                ),
                'statutReservation' => 'Confirmee',
                'id_traite_par' => Auth::guard('sanctum')->id(),
            ]);

            return [
                'paiement' => $paiement->fresh(),
                'reservation' => $reservation->fresh()
            ];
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

    public function refuser($id)
    {
        $resultat = DB::transaction(function () use ($id) {

            $paiement = Paiement::where('id', $id)
                ->lockForUpdate()
                ->first();

            if (!$paiement) {
                return [
                    'error' => 'Paiement introuvable.',
                    'status' => 404
                ];
            }

            if ($paiement->statutPaiement !== 'En_Attente') {
                return [
                    'error' => 'Ce paiement a déjà été traité.',
                    'status' => 409
                ];
            }

            $paiement->update([
                'statutPaiement' => 'Refuse',
            ]);

            return [
                'paiement' => $paiement->fresh()
            ];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error']
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Paiement refusé. La réservation reste en attente.',
            'paiement' => $resultat['paiement'],
        ], 200);
    }

    public function adminIndex()
    {
        $paiements = Paiement::with([
            'reservation.client',
            'reservation.voiture'
        ])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de tous les paiements.',
            'paiements' => $paiements
        ], 200);
    }
}
