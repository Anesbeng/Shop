<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::withCount('products')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:60|unique:categories,name']);

        $slug = Str::slug($data['name']) ?: Str::random(6);
        if (Category::where('slug', $slug)->exists()) {
            $slug .= '-' . Str::random(3);
        }

        return response()->json(Category::create(['name' => $data['name'], 'slug' => $slug]), 201);
    }

    public function destroy(Category $category)
    {
        $category->delete(); // its products stay, just without a category
        return response()->json(['message' => 'Category deleted.']);
    }
}