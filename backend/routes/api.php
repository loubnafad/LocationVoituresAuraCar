<?php
use App\Http\Controllers\FideliteController;
use App\Http\Controllers\CodePromoController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\LivraisonController;
use App\Http\Controllers\CandidatureController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\VoitureController;

// Rôles du schéma : visiteur (pas de login), client, co_admin, admin, convoyeur

// ---------- Routes publiques ----------
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/voitures', [VoitureController::class, 'index']);
Route::get('/voitures/{id}', [VoitureController::class, 'show']);
// Route::post('/reservations', [ReservationController::class, 'store']);
//   → réservation invité : crée un utilisateur role='visiteur' (mot_de_passe NULL)
//     puis la réservation

// ---------- Routes connectées (tous rôles) ----------
Route::middleware('auth:sanctum')->group(function () {
    // Notifications
Route::get('/notifications', [NotificationController::class, 'index']);
Route::put('/notifications/{id}/lue', [NotificationController::class, 'marquerCommeLue']);
// Codes promo
Route::get('/codes-promo', [CodePromoController::class, 'index']);

Route::middleware('role:admin')->group(function () {
    Route::post('/codes-promo', [CodePromoController::class, 'store']);
    Route::delete('/codes-promo/{codePromo}', [CodePromoController::class, 'destroy']);
});
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
// ---------- Candidatures : convoyeur potentiel ----------
Route::post('/candidatures', [CandidatureController::class, 'store']);
Route::get('/mes-candidatures', [CandidatureController::class, 'mesCandidatures']);
    // ---------- Admin ----------
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        // Route::post('/voitures', [VoitureController::class, 'store']);
        // Route::post('/codes-promo', ...);
    });

   Route::middleware('role:admin,co_admin')->prefix('gestion')->group(function () {

    // Consulter toutes les candidatures
    Route::get('/candidatures', [CandidatureController::class, 'index']);

    // Accepter ou refuser une candidature
    Route::put('/candidatures/{id}/statut', [CandidatureController::class, 'updateStatus']);
    // Gestion des livraisons (agent et admin)
    Route::get('/livraisons', [LivraisonController::class, 'indexAgent']);

    // Affecter un convoyeur à une livraison
    Route::put('/livraisons/{id}/affecter', [LivraisonController::class, 'affecterConvoyeur']);
});

   // ---------- Client (fidélité) ----------
Route::middleware('role:client')->prefix('client')->group(function () {

    // Consulter ses points de fidélité
    Route::get('/fidelite', [FideliteController::class, 'index']);

});

   // ---------- Convoyeur ----------
Route::middleware('role:convoyeur')->prefix('convoyeur')->group(function () {

    // Consulter ses livraisons
    Route::get('/livraisons', [LivraisonController::class, 'index']);

    // Consulter une livraison
    Route::get('/livraisons/{id}', [LivraisonController::class, 'show']);

    // Modifier le statut d'une livraison
    Route::put('/livraisons/{id}/statut', [LivraisonController::class, 'updateStatus']);

});
});
