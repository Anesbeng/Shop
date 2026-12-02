<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Wilaya extends Model
{
    protected $fillable = ['code', 'name', 'delivery_price', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}