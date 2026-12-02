<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'customer_name', 'phone', 'address', 'notes', 'total', 'status',
        'wilaya_id', 'wilaya_name', 'commune', 'subtotal', 'delivery_cost',
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}