
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\AnnulationController;
use App\Http\Controllers\DashboardController;

use App\Http\Controllers\CandidatureController;
use App\Http\Controllers\LivraisonController;
use App\Http\Controllers\FideliteController;
use App\Http\Controllers\CodePromoController;
use App\Http\Controllers\NotificationController;

// ---------- Routes publiques ----------

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);

Route::post('/reservations', [ReservationController::class, 'store']);
Route::post('/paiements', [PaiementController::class, 'store']);
Route::post('/annulations', [AnnulationController::class, 'store']);

// ---------- Routes protégées ----------

Route::middleware('auth:sanctum')->group(function () {

    // Authentification
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/lue', [NotificationController::class, 'marquerCommeLue']);

    // Codes promo : consultation
    Route::get('/codes-promo', [CodePromoController::class, 'index']);

    // Candidatures du candidat
    Route::post('/candidatures', [CandidatureController::class, 'store']);
    Route::get('/mes-candidatures', [CandidatureController::class, 'mesCandidatures']);

    // ---------- Administration ----------

    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Tableau de bord
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Réservations
        Route::get('/reservations', [ReservationController::class, 'adminIndex']);

        // Paiements
        Route::get('/paiements', [PaiementController::class, 'adminIndex']);
        Route::patch('/paiements/{id}/confirmer', [PaiementController::class, 'confirmer']);
        Route::patch('/paiements/{id}/refuser', [PaiementController::class, 'refuser']);

        // Annulations et remboursements
        Route::get('/annulations', [AnnulationController::class, 'index']);
        Route::patch('/annulations/{id}/accepter', [AnnulationController::class, 'accepter']);
        Route::patch('/annulations/{id}/refuser', [AnnulationController::class, 'refuser']);

        // Codes promo
        Route::post('/codes-promo', [CodePromoController::class, 'store']);
        Route::delete('/codes-promo/{codePromo}', [CodePromoController::class, 'destroy']);
    });

    // ---------- Admin et co-admin ----------

    Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {

        // Candidatures
        Route::get('/candidatures', [CandidatureController::class, 'index']);
        Route::put('/candidatures/{id}/statut', [CandidatureController::class, 'updateStatus']);

        // Livraisons
        Route::get('/livraisons', [LivraisonController::class, 'indexAgent']);
        Route::get('/convoyeurs', [LivraisonController::class, 'listeConvoyeurs']);
        Route::put('/livraisons/{id}/affecter', [LivraisonController::class, 'affecterConvoyeur']);
    });

    // ---------- Client ----------

    Route::middleware('role:client')->prefix('client')->group(function () {

        Route::get('/reservations', [ReservationController::class, 'index']);
        Route::get('/fidelite', [FideliteController::class, 'index']);
    });

    // ---------- Convoyeur ----------

    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {

        Route::get('/livraisons', [LivraisonController::class, 'index']);
        Route::get('/livraisons/{id}', [LivraisonController::class, 'show']);
        Route::put('/livraisons/{id}/statut', [LivraisonController::class, 'updateStatus']);
    });
});
