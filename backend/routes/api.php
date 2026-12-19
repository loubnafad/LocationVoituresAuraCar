
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\PaiementController;

// Authentification
Route::post('/auth/login', [AuthController::class, 'login']);

// Voitures
Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);

// Réservations publiques (avec ou sans compte)
Route::post('/reservations', [ReservationController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {

    // Authentification
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Paiement
    Route::post('/paiements', [PaiementController::class, 'store']);

    // Administration
    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Confirmer un paiement
        Route::patch('/paiements/{id}/confirmer', [
            PaiementController::class,
            'confirmer'
        ]);

        // Refuser un paiement
        Route::patch('/paiements/{id}/refuser', [
            PaiementController::class,
            'refuser'
        ]);

    });

    // Gestion
    Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {
    });

    // Client
    Route::middleware('role:client')->prefix('client')->group(function () {
    });

    // Convoyeur
    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {
    });
});
