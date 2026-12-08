<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
protected $fillable = ['order_id', 'product_id', 'product_name', 'product_variant_id', 'size', 'quantity', 'unit_price'];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}