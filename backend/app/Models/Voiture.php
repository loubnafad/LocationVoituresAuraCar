<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Voiture extends Model
{
    protected $table = 'voiture';
    public $timestamps = false;
    public function images()
{
    return $this->hasMany(VoitureImage::class, 'id_voiture')->orderBy('ordre');
}
}

