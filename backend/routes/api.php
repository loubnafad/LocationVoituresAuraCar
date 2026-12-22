
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\AnnulationController;

// Rôles : visiteur (sans connexion), client, co_admin, admin, convoyeur

// ---------- Routes publiques ----------
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);

// ---------- Réservations, paiements et annulations ----------
Route::post('/reservations', [ReservationController::class, 'store']);
Route::post('/paiements', [PaiementController::class, 'store']);
Route::post('/annulations', [AnnulationController::class, 'store']);

// ---------- Routes connectées ----------
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // ---------- Admin ----------
    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Gestion des paiements
        Route::patch('/paiements/{id}/confirmer', [
            PaiementController::class,
            'confirmer'
        ]);

        Route::patch('/paiements/{id}/refuser', [
            PaiementController::class,
            'refuser'
        ]);

        // Gestion des annulations
        Route::get('/annulations', [AnnulationController::class, 'index']);

        Route::patch('/annulations/{id}/accepter', [
            AnnulationController::class,
            'accepter'
        ]);

        Route::patch('/annulations/{id}/refuser', [
            AnnulationController::class,
            'refuser'
        ]);
    });

    // Routes réservées à l'administrateur secondaire
    Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {
    });

    // Routes réservées aux clients
    Route::middleware('role:client')->prefix('client')->group(function () {

        Route::get('/reservations', [
            ReservationController::class,
            'index'
        ]);
    });

    // Routes réservées aux convoyeurs
    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {
    });
});
