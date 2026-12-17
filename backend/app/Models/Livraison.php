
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
}
