<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;

// Rôles du schéma : visiteur (pas de login), client, co_admin, admin, convoyeur

// ---------- Routes publiques ----------
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);
// Route::post('/reservations', [ReservationController::class, 'store']);
//   → réservation invité : crée un utilisateur role='visiteur' (mot_de_passe NULL)
//     puis la réservation

// ---------- Routes connectées (tous rôles) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // ---------- Admin ----------
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        // Route::post('/voitures', [VoitureController::class, 'store']);
        // Route::post('/codes-promo', ...);
    });

    // ---------- Admin + co-admin (traitement des réservations et candidatures) ----------
    Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {
        // Route::put('/reservations/{id}', [ReservationController::class, 'update']);
        // Route::put('/candidatures/{id}', ...);
    });

    // ---------- Client (fidélité) ----------
    Route::middleware('role:client')->prefix('client')->group(function () {
        // Route::get('/reservations', ...);
    });

    // ---------- Convoyeur ----------
    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {
        // Route::get('/livraisons', ...);
        // Route::put('/livraisons/{id}', ...);
    });


});
