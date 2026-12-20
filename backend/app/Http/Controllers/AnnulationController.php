<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Annulation;
use App\Models\Reservation;
use App\Models\Remboursement;
use App\Models\Paiement;

class AnnulationController extends Controller
{
    /**
     * Envoyer une demande d'annulation.
     */
    public function store(Request $request)
    {
        $clientConnecte = Auth::guard('sanctum')->user();

        $rules = [
            'id_reservation' => 'required|exists:reservation,id',
            'motif' => 'nullable|string',
        ];

        if (!$clientConnecte) {
            $rules['email'] = 'required|email';
            $rules['codeSerie'] = 'required|string';
        }

        $validated = $request->validate($rules);

        return DB::transaction(function () use (
            $validated,
            $clientConnecte
        ) {
            $reservation = Reservation::where(
                'id',
                $validated['id_reservation']
            )
                ->lockForUpdate()
                ->firstOrFail();

            // Vérifier que le client possède cette réservation.
            if ($clientConnecte) {
                if (
                    $clientConnecte->role !== 'client' ||
                    $reservation->id_client != $clientConnecte->id
                ) {
                    return response()->json([
                        'message' => 'Vous n\'êtes pas autorisé à annuler cette réservation.',
                    ], 403);
                }
            } else {
                $client = $reservation->client;

                if (
                    !$client ||
                    $client->role !== 'visiteur' ||
                    $client->email !== $validated['email'] ||
                    $reservation->codeSerie !== $validated['codeSerie']
                ) {
                    return response()->json([
                        'message' => 'Informations de réservation invalides.',
                    ], 403);
                }
            }

            if (
                in_array(
                    $reservation->statutReservation,
                    ['Annulee', 'Refusee']
                )
            ) {
                return response()->json([
                    'message' => 'Cette réservation ne peut pas être annulée.',
                ], 422);
            }

            $demandeExistante = Annulation::where(
                'id_reservation',
                $reservation->id
            )
                ->where('statutAnnulation', 'En_Attente')
                ->exists();

            if ($demandeExistante) {
                return response()->json([
                    'message' => 'Une demande d\'annulation est déjà en attente.',
                ], 409);
            }

            $annulation = Annulation::create([
                'id_reservation' => $reservation->id,
                'motif' => $validated['motif'] ?? null,
                'montantRembourse' => 0,
                'statutAnnulation' => 'En_Attente',
            ]);

            return response()->json([
                'message' => 'Votre demande d’annulation a été envoyée.',
                'annulation' => $annulation,
            ], 201);
        });
    }

    /**
     * Afficher toutes les demandes d'annulation.
     */
    public function index()
    {
        $annulations = Annulation::with([
            'reservation.client',
            'reservation.voiture',
            'remboursement',
        ])->get();

        return response()->json([
            'annulations' => $annulations,
        ], 200);
    }

    /**
     * Accepter une demande d'annulation et effectuer le calcul du remboursement.
     */
    public function accepter(Request $request, $id)
    {
        $validated = $request->validate([
            'tauxRemboursement' => 'required|integer|in:50,100',
        ]);

        return DB::transaction(function () use ($id, $validated) {

            $annulation = Annulation::where('id', $id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($annulation->statutAnnulation !== 'En_Attente') {
                return response()->json([
                    'message' => 'Cette demande a déjà été traitée.',
                ], 422);
            }

            $reservation = Reservation::where(
                'id',
                $annulation->id_reservation
            )
                ->lockForUpdate()
                ->firstOrFail();

            $paiements = Paiement::where(
                'id_reservation',
                $reservation->id
            )
                ->where('statutPaiement', 'Accepte')
                ->lockForUpdate()
                ->get();

            $montantPaye = round($paiements->sum('montant'), 2);

            $montantRembourse = round(
                $montantPaye * $validated['tauxRemboursement'] / 100,
                2
            );

            // Mettre à jour la demande d'annulation.
            $annulation->update([
                'statutAnnulation' => 'Acceptee',
                'montantRembourse' => $montantRembourse,
            ]);

            // Annuler la réservation.
            $reservation->update([
                'statutReservation' => 'Annulee',
            ]);

            if ($montantRembourse > 0) {

                // Enregistrer le remboursement.
                Remboursement::create([
                    'id_annulation' => $annulation->id,
                    'montant' => $montantRembourse,
                ]);

                // Changer le statut uniquement si le remboursement est total.
                if ($montantRembourse >= $montantPaye) {
                    foreach ($paiements as $paiement) {
                        $paiement->update([
                            'statutPaiement' => 'Rembourse',
                        ]);
                    }
                }
            }

            return response()->json([
                'message' => 'La demande d’annulation a été acceptée.',
                'montantPaye' => $montantPaye,
                'tauxRemboursement' => $validated['tauxRemboursement'],
                'montantRembourse' => $montantRembourse,
                'annulation' => $annulation->fresh(),
                'reservation' => $reservation->fresh(),
            ], 200);
        });
    }

    /**
     * Refuser une demande d'annulation.
     */
    public function refuser($id)
    {
        $annulation = Annulation::find($id);

        if (!$annulation) {
            return response()->json([
                'message' => 'Demande d\'annulation introuvable.',
            ], 404);
        }

        if ($annulation->statutAnnulation !== 'En_Attente') {
            return response()->json([
                'message' => 'Cette demande a déjà été traitée.',
            ], 422);
        }

        $annulation->update([
            'statutAnnulation' => 'Refusee',
            'montantRembourse' => 0,
        ]);

        return response()->json([
            'message' => 'La demande d’annulation a été refusée.',
            'annulation' => $annulation->fresh(),
        ], 200);
    }
}
