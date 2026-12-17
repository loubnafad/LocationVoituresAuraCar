<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $table = 'reservation';

    public $timestamps = false;

    protected $fillable = [
        'id_client',
        'id_traite_par',
        'id_voiture',
        'codePromo',
        'dateDebut',
        'dateFin',
        'montantTotal',
        'statutReservation',
        'montantAcompte',
        'montantRestant',
        'codeSerie',
        'villeLivraison',
        'adresseLivraison',
        'dateLivraison',
    ];    

    // Une réservation appartient à un client
    public function client()
    {
        return $this->belongsTo(User::class, 'id_client');
    }

    // Une réservation concerne une voiture
    public function voiture()
    {
        return $this->belongsTo(Voiture::class, 'id_voiture');
    }

    // Une réservation possède une livraison
    public function livraison()
    {
        return $this->hasOne(Livraison::class, 'id_reservation');
    }

    // Une réservation peut avoir plusieurs paiements
    public function paiements()
    {
        return $this->hasMany(Paiement::class, 'id_reservation');
    }
}
