<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class ProductImage extends Model
{
    protected $fillable = ['product_id', 'url', 'position'];

    protected function url(): Attribute
    {
        return Attribute::get(
            fn ($v) => $v && !str_starts_with($v, 'http') ? url($v) : $v
        );
    }
}