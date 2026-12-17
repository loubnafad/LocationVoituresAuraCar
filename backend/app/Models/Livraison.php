
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Livraison extends Model
{
    protected $table = 'livraison';

    public $timestamps = false;

    protected $fillable = [
        'id_reservation',
        'id_convoyeur',
        'id_lieu_livraison',
        'dateLivraison',
        'statutLivraison',
    ];

    // Une livraison appartient à une réservation
    public function reservation()
    {
        return $this->belongsTo(Reservation::class, 'id_reservation');
    }

    // Une livraison appartient à un lieu
    public function lieuLivraison()
    {
        return $this->belongsTo(LieuLivraison::class, 'id_lieu_livraison');
    }

    // Une livraison appartient à un convoyeur
    public function convoyeur()
    {
        return $this->belongsTo(User::class, 'id_convoyeur');
    }
}
