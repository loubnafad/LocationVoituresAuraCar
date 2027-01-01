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
        'role_traite_par',
        'dateCreation',
        'dateTraitement',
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

    public function client()
    {
        return $this->belongsTo(User::class, 'id_client');
    }

    public function voiture()
    {
        return $this->belongsTo(Voiture::class, 'id_voiture');
    }

    public function livraison()
    {
        return $this->hasOne(Livraison::class, 'id_reservation');
    }

    public function paiements()
    {
        return $this->hasMany(Paiement::class, 'id_reservation');
    }

    public function annulation()
    {
        return $this->hasOne(Annulation::class, 'id_reservation');
    }

    public function services()
    {
        return $this->belongsToMany(
            ServiceSupplementaire::class,
            'reservation_service',
            'id_reservation',
            'id_service_sup'
        )->withPivot([
            'quantite',
            'prixUnitaire',
            'sousTotal',
        ]);
    }

    public function traitePar()
    {
        return $this->belongsTo(User::class, 'id_traite_par');
    }
}