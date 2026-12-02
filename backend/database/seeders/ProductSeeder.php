<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            ['name' => 'Classic T-Shirt', 'price' => 19.99, 'stock' => 50],
            ['name' => 'Canvas Backpack', 'price' => 39.50, 'stock' => 30],
            ['name' => 'Ceramic Mug',     'price' => 9.00,  'stock' => 100],
            ['name' => 'Desk Lamp',       'price' => 24.90, 'stock' => 20],
        ];

        foreach ($products as $p) {
            Product::create($p + [
                'slug' => Str::slug($p['name']),
                'description' => 'A quality product for your daily life.',
                'image_url' => 'https://picsum.photos/seed/' . Str::slug($p['name']) . '/400/300',
            ]);
        }
    }
}