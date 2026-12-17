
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
    ];

    public function livraison()
    {
        return $this->hasOne(Livraison::class, 'id_reservation');
    }

    public function paiements()
    {
        return $this->hasMany(Paiement::class, 'id_reservation');
    }
}
