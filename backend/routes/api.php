<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\AnnulationController;

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);

Route::post('/reservations', [ReservationController::class, 'store']);
Route::post('/annulations', [AnnulationController::class, 'store']);

Route::post('/paiements', [PaiementController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::middleware('role:admin')->prefix('admin')->group(function () {

        Route::patch('/paiements/{id}/confirmer', [
            PaiementController::class,
            'confirmer'
        ]);

        Route::patch('/paiements/{id}/refuser', [
            PaiementController::class,
            'refuser'
        ]);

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

    Route::middleware('role:admin,co_admin')
        ->prefix('gestion')
        ->group(function () {
        });

    Route::middleware('role:client')
        ->prefix('client')
        ->group(function () {
        });

    Route::middleware('role:convoyeur')
        ->prefix('convoyeur')
        ->group(function () {
        });
});