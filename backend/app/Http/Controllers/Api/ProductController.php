<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;

class ProductController extends Controller
{
    private array $with = [
        'variants:id,product_id,size,stock',
        'category:id,name,slug',
        'images:id,product_id,url,position',
    ];

    public function index()
    {
        return Product::with($this->with)
            ->where('is_active', true)
            ->latest()
            ->get(['id', 'name', 'slug', 'description', 'price', 'discount_percent', 'image_url', 'category_id']);
    }

    public function show(string $slug)
    {
        return Product::with($this->with)
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();
    }
}