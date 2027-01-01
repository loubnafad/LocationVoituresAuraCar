<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\AnnulationController;
use App\Http\Controllers\ReservationAdminController;
use App\Http\Controllers\VoitureAdminController;
use App\Http\Controllers\DashboardAdminController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CodePromoAdminController;
use App\Http\Controllers\CandidatureController;
use App\Http\Controllers\LivraisonController;
use App\Http\Controllers\FideliteController;
use App\Http\Controllers\CodePromoController;
use App\Http\Controllers\NotificationController;

// Routes publiques
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);
Route::get(
    '/services-supplementaires',
    [ReservationController::class, 'servicesDisponibles']
);

Route::post('/reservations', [ReservationController::class, 'store']);
Route::post('/paiements', [PaiementController::class, 'store']);
Route::post('/annulations', [AnnulationController::class, 'store']);

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put(
        '/notifications/{id}/lue',
        [NotificationController::class, 'marquerCommeLue']
    );

    Route::get('/codes-promo', [CodePromoController::class, 'index']);

    Route::post('/candidatures', [CandidatureController::class, 'store']);
    Route::get(
        '/mes-candidatures',
        [CandidatureController::class, 'mesCandidatures']
    );

    // Administration générale réservée à l'admin
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/codes-promo', [CodePromoAdminController::class, 'index']);
        Route::get('/codes-promo/clients', [CodePromoAdminController::class, 'clients']);
        Route::post('/codes-promo', [CodePromoAdminController::class, 'store']);
        Route::put('/codes-promo/{code}', [CodePromoAdminController::class, 'update']);
        Route::delete('/codes-promo/{code}', [CodePromoAdminController::class, 'destroy']);

        Route::get('/stats', [DashboardAdminController::class, 'stats']);

        // Routes admin existantes pour ajouter ou supprimer une réservation
        Route::post(
            '/reservations',
            [ReservationAdminController::class, 'store']
        );
        Route::delete(
            '/reservations/{id}',
            [ReservationAdminController::class, 'destroy']
        );

        Route::get('/voitures', [VoitureAdminController::class, 'index']);
        Route::post('/voitures', [VoitureAdminController::class, 'store']);
        Route::put('/voitures/{id}', [VoitureAdminController::class, 'update']);
        Route::delete('/voitures/{id}', [VoitureAdminController::class, 'destroy']);
        Route::delete(
            '/voitures/{id}/images/{imageId}',
            [VoitureAdminController::class, 'destroyImage']
        );
        Route::put(
            '/voitures/{id}/images/{imageId}/principale',
            [VoitureAdminController::class, 'principale']
        );
    });

    // Réservations, paiements, annulations et remboursements : admin et co-admin
    Route::middleware('role:admin,co_admin')->prefix('admin')->group(function () {
        Route::get('/reservations', [ReservationController::class, 'adminIndex']);
        Route::put('/reservations/{id}', [ReservationController::class, 'updateAdmin']);
        Route::patch(
            '/reservations/{id}/confirmer',
            [ReservationController::class, 'confirmerAdmin']
        );
        Route::patch(
            '/reservations/{id}/refuser',
            [ReservationController::class, 'refuserAdmin']
        );

        Route::get('/paiements', [PaiementController::class, 'adminIndex']);
        Route::patch(
            '/paiements/{id}/confirmer',
            [PaiementController::class, 'confirmer']
        );
        Route::patch(
            '/paiements/{id}/refuser',
            [PaiementController::class, 'refuser']
        );

        Route::get('/annulations', [AnnulationController::class, 'index']);
        Route::patch(
            '/annulations/{id}/accepter',
            [AnnulationController::class, 'accepter']
        );
        Route::patch(
            '/annulations/{id}/refuser',
            [AnnulationController::class, 'refuser']
        );

        Route::patch(
            '/remboursements/{id}/confirmer',
            [PaiementController::class, 'confirmerRemboursement']
        );
        Route::patch(
            '/remboursements/{id}/refuser',
            [PaiementController::class, 'refuserRemboursement']
        );
    });

    // Gestion des candidatures et livraisons : admin et co-admin
    Route::middleware('role:admin,co_admin')
        ->prefix('gestion')
        ->group(function () {
            Route::get('/candidatures', [CandidatureController::class, 'index']);
            Route::put(
                '/candidatures/{id}/statut',
                [CandidatureController::class, 'updateStatus']
            );

            Route::get('/livraisons', [LivraisonController::class, 'indexAgent']);
            Route::get('/convoyeurs', [LivraisonController::class, 'listeConvoyeurs']);
            Route::put(
                '/livraisons/{id}/affecter',
                [LivraisonController::class, 'affecterConvoyeur']
            );
        });

    // Espace client
    Route::middleware('role:client')->prefix('client')->group(function () {
        Route::get('/reservations', [ReservationController::class, 'index']);
        Route::get('/fidelite', [FideliteController::class, 'index']);
    });

    // Espace convoyeur
    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {
        Route::get('/livraisons', [LivraisonController::class, 'index']);
        Route::get('/livraisons/{id}', [LivraisonController::class, 'show']);
        Route::put(
            '/livraisons/{id}/statut',
            [LivraisonController::class, 'updateStatus']
        );
    });
});