
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;
use App\Http\Controllers\ReservationController;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);

Route::post('/reservations', [ReservationController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::middleware('role:admin')->prefix('admin')->group(function () {
    });

    Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {
    });

    Route::middleware('role:client')->prefix('client')->group(function () {
    });

    Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {
    });
});
