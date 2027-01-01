<?php

namespace App\Http\Controllers;

use App\Models\Paiement;
use App\Models\Reservation;
use App\Models\Remboursement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class PaiementController extends Controller
{
    /**
     * Créer une demande de paiement de l'acompte.
     */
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
                'message' => 'Seuls les clients peuvent payer avec leur compte.',
            ], 403);
        }

        $resultat = DB::transaction(function () use (
            $validated,
            $clientConnecte
        ) {
            $reservation = Reservation::whereKey($validated['id_reservation'])
                ->lockForUpdate()
                ->first();

            if (!$reservation) {
                return [
                    'error' => 'Réservation introuvable.',
                    'status' => 404,
                ];
            }

            if ($clientConnecte) {
                if ((int) $reservation->id_client !== (int) $clientConnecte->id) {
                    return [
                        'error' => 'Vous ne pouvez pas payer cette réservation.',
                        'status' => 403,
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
                        'status' => 403,
                    ];
                }
            }

            if ($reservation->statutReservation !== 'En_Attente') {
                return [
                    'error' => 'Cette réservation ne peut pas être payée.',
                    'status' => 409,
                ];
            }

            if ((float) $reservation->montantAcompte > 0) {
                return [
                    'error' => 'Un acompte a déjà été accepté pour cette réservation.',
                    'status' => 409,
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
                    'status' => 409,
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
                    'status' => 409,
                ];
            }

            $montantAcompte = round(
                (float) $reservation->montantTotal * 0.50,
                2
            );

            $paiement = Paiement::create([
                'id_reservation' => $reservation->id,
                'montant' => $montantAcompte,
                'modePaiement' => $validated['modePaiement'],
                'referenceCMI' => null,
                'statutPaiement' => 'En_Attente',
                'id_demande_par' => $reservation->id_client,
                'role_demande_par' => $clientConnecte?->role ?? 'visiteur',
            ]);

            return [
                'paiement' => $paiement,
            ];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error'],
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Demande de paiement enregistrée, en attente de validation par l’administration.',
            'paiement' => $resultat['paiement'],
        ], 201);
    }

    /**
     * Accepter le paiement de l'acompte et confirmer la réservation.
     */
    public function confirmer($id)
    {
        $resultat = DB::transaction(function () use ($id) {
            $acteur = Auth::guard('sanctum')->user();

            $paiement = Paiement::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$paiement) {
                return [
                    'error' => 'Paiement introuvable.',
                    'status' => 404,
                ];
            }

            if ($paiement->statutPaiement !== 'En_Attente') {
                return [
                    'error' => 'Ce paiement a déjà été traité.',
                    'status' => 409,
                ];
            }

            $reservation = Reservation::whereKey($paiement->id_reservation)
                ->lockForUpdate()
                ->first();

            if (
                !$reservation ||
                $reservation->statutReservation !== 'En_Attente'
            ) {
                return [
                    'error' => 'Cette réservation ne peut pas être confirmée.',
                    'status' => 409,
                ];
            }

            $acompteRequis = round(
                (float) $reservation->montantTotal * 0.50,
                2
            );

            if (
                abs(
                    (float) $paiement->montant - $acompteRequis
                ) > 0.01
            ) {
                return [
                    'error' => 'Le montant du paiement ne correspond pas à l’acompte requis de 50 %.',
                    'status' => 422,
                ];
            }

            $paiement->update([
                'statutPaiement' => 'Accepte',
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
            ]);

            $reservation->update([
                'montantAcompte' => $paiement->montant,
                'montantRestant' => max(
                    0,
                    (float) $reservation->montantTotal
                        - (float) $paiement->montant
                ),
                'statutReservation' => 'Confirmee',
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
            ]);

            return [
                'paiement' => $paiement->fresh(),
                'reservation' => $reservation->fresh(),
            ];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error'],
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Paiement accepté et réservation confirmée.',
            'paiement' => $resultat['paiement'],
            'reservation' => $resultat['reservation'],
        ]);
    }

    /**
     * Refuser un paiement en attente.
     */
    public function refuser(Request $request, $id)
    {
        $validated = $request->validate([
            'motif' => 'required|string|max:500',
        ]);

        $resultat = DB::transaction(function () use ($id, $validated) {
            $acteur = Auth::guard('sanctum')->user();

            $paiement = Paiement::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$paiement) {
                return [
                    'error' => 'Paiement introuvable.',
                    'status' => 404,
                ];
            }

            if ($paiement->statutPaiement !== 'En_Attente') {
                return [
                    'error' => 'Ce paiement a déjà été traité.',
                    'status' => 409,
                ];
            }

            $paiement->update([
                'statutPaiement' => 'Refuse',
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
                'motifRefus' => $validated['motif'],
            ]);

            return [
                'paiement' => $paiement->fresh(),
            ];
        });

        if (isset($resultat['error'])) {
            return response()->json([
                'message' => $resultat['error'],
            ], $resultat['status']);
        }

        return response()->json([
            'message' => 'Paiement refusé. La réservation reste en attente.',
            'paiement' => $resultat['paiement'],
        ]);
    }

    /**
     * Afficher tous les paiements pour l'administration.
     */
    public function adminIndex()
    {
        $paiements = Paiement::with([
            'reservation.client',
            'reservation.voiture',
            'traitePar:id,nom,prenom,role',
        ])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'message' => 'Liste de tous les paiements.',
            'paiements' => $paiements,
        ]);
    }

    /**
     * Marquer un remboursement en attente comme effectué.
     */
    public function confirmerRemboursement($id)
    {
        return DB::transaction(function () use ($id) {
            $acteur = Auth::guard('sanctum')->user();

            $remboursement = Remboursement::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$remboursement) {
                return response()->json([
                    'message' => 'Remboursement introuvable.',
                ], 404);
            }

            if ($remboursement->statutRemboursement !== 'En_Attente') {
                return response()->json([
                    'message' => 'Ce remboursement a déjà été traité.',
                ], 409);
            }

            $remboursement->update([
                'statutRemboursement' => 'Effectue',
                'dateRemboursement' => now(),
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
                'motifRefus' => null,
            ]);

            $annulation = $remboursement->annulation;
            $reservation = $annulation?->reservation;

            if (
                $reservation &&
                (float) $remboursement->montant
                    >= (float) $reservation->montantAcompte
            ) {
                Paiement::where('id_reservation', $reservation->id)
                    ->where('statutPaiement', 'Accepte')
                    ->update([
                        'statutPaiement' => 'Rembourse',
                    ]);
            }

            return response()->json([
                'message' => 'Remboursement marqué comme effectué.',
                'remboursement' => $remboursement->fresh(),
            ]);
        });
    }

    /**
     * Refuser un remboursement en attente.
     */
    public function refuserRemboursement(Request $request, $id)
    {
        $validated = $request->validate([
            'motif' => 'required|string|max:500',
        ]);

        return DB::transaction(function () use ($id, $validated) {
            $acteur = Auth::guard('sanctum')->user();

            $remboursement = Remboursement::whereKey($id)
                ->lockForUpdate()
                ->first();

            if (!$remboursement) {
                return response()->json([
                    'message' => 'Remboursement introuvable.',
                ], 404);
            }

            if ($remboursement->statutRemboursement !== 'En_Attente') {
                return response()->json([
                    'message' => 'Ce remboursement a déjà été traité.',
                ], 409);
            }

            $remboursement->update([
                'statutRemboursement' => 'Refuse',
                'id_traite_par' => $acteur?->id,
                'role_traite_par' => $acteur?->role,
                'dateTraitement' => now(),
                'motifRefus' => $validated['motif'],
            ]);

            return response()->json([
                'message' => 'Remboursement refusé.',
                'remboursement' => $remboursement->fresh(),
            ]);
        });
    }
}