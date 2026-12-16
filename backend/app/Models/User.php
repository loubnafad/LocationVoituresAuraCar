<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'utilisateur';
    public $timestamps = false;          // la table n'a pas created_at / updated_at

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'mot_de_passe',
        'role',
        'statut_compte',
        'points_fidelite',
    ];

    protected $hidden = ['mot_de_passe'];

    // Laravel doit lire "mot_de_passe" au lieu de "password"
    public function getAuthPassword()
    {
        return $this->mot_de_passe;
    }

    public function getAuthPasswordName()
    {
        return 'mot_de_passe';
    }
}
