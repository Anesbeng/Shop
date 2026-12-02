<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name', 'slug', 'description', 'price', 'image_url',
        'is_active', 'category_id', 'discount_percent',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'price' => 'decimal:2',
        'discount_percent' => 'integer',
    ];

    protected $appends = ['total_stock', 'final_price'];

    public function variants()
    {
        return $this->hasMany(ProductVariant::class)->orderBy('id');
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('position')->orderBy('id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function getTotalStockAttribute(): int
    {
        return (int) $this->variants->sum('stock');
    }

    // The price the customer really pays (the only price the server trusts)
    public function getFinalPriceAttribute(): float
    {
        $price = (float) $this->price;
        $d = (int) $this->discount_percent;

        return $d > 0 ? round($price * (100 - $d) / 100) : $price;
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(
            fn ($v) => $v && !str_starts_with($v, 'http') ? url($v) : $v
        );
    }
}