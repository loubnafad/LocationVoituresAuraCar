<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceSupplementaire extends Model
{
    protected $table = 'service_supplementaire';

    public $timestamps = false;

    protected $fillable = [
        'nom',
        'description',
        'prix',
    ];

    public function reservations()
    {
        return $this->belongsToMany(
            Reservation::class,
            'reservation_service',
            'id_service_sup',
            'id_reservation'
        )->withPivot([
            'quantite',
            'prixUnitaire',
            'sousTotal',
        ]);
    }
}