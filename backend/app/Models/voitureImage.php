<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class VoitureImage extends Model
{
    protected $table = 'voiture_image';
    public $timestamps = false;
    protected $fillable = ['id_voiture', 'chemin', 'ordre', 'est_principale'];
    protected $casts = ['est_principale' => 'boolean'];
}