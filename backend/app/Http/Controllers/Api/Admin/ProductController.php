<?php

namespace App\Http\Controllers\Api\Admin;
use App\Services\ImageStore;
use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index()
    {
        return Product::with(['variants', 'category:id,name', 'images'])->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $fields = $this->productFields($data);
        $fields['slug'] = $this->uniqueSlug($fields['name']);

        $product = DB::transaction(function () use ($fields, $data, $request) {
            $product = Product::create($fields);
            $product->variants()->createMany($data['variants']);
            $this->syncImages($request, $product);
            return $product;
        });

        return response()->json($product->load('variants', 'category', 'images'), 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $this->validated($request);
        $fields = $this->productFields($data);

        if ($fields['name'] !== $product->name) {
            $fields['slug'] = $this->uniqueSlug($fields['name'], $product->id);
        }

        DB::transaction(function () use ($product, $fields, $data, $request) {
            $product->update($fields);

            $variants = $data['variants'];
            $product->variants()->whereNotIn('size', collect($variants)->pluck('size'))->delete();
            foreach ($variants as $v) {
                $product->variants()->updateOrCreate(
                    ['size' => $v['size']],
                    ['stock' => $v['stock']]
                );
            }

            $this->syncImages($request, $product);
        });

        return $product->fresh(['variants', 'category', 'images']);
    }

public function destroy(Product $product)
{
    // Remember the photos, delete the product, then remove the files
    $urls = $product->images()->get()->map(fn ($img) => $img->getRawOriginal('url'))->all();

    $product->delete(); // sizes and image rows go with it; old order lines keep their name

    foreach ($urls as $url) {
        try {
            ImageStore::delete($url);
        } catch (\Throwable $e) {
            // the product is already deleted: a leftover file is not worth an error
        }
    }

    return response()->json(['message' => 'Product deleted permanently.']);
}

    private function validated(Request $request): array
    {
        return $request->validate([
            'name'               => 'required|string|max:150',
            'description'        => 'nullable|string|max:2000',
            'price'              => 'required|numeric|min:0',
            'discount_percent'   => 'nullable|integer|min:0|max:90',
            'category_id'        => 'nullable|exists:categories,id',
            'is_active'          => 'nullable|boolean',
            'variants'           => 'required|array|min:1',
            'variants.*.size'    => 'required|string|max:20|distinct:ignore_case',
            'variants.*.stock'   => 'required|integer|min:0',
            'images'             => 'nullable|array|max:6',
            'images.*'           => 'image|max:2048',
            'remove_image_ids'   => 'nullable|array',
            'remove_image_ids.*' => 'integer',
            'cover_image_id'     => 'nullable|integer',
        ]);
    }

    private function productFields(array $data): array
    {
        $fields = Arr::only($data, ['name', 'description', 'price', 'category_id', 'is_active']);
        $fields['discount_percent'] = (int) ($data['discount_percent'] ?? 0);

        return $fields;
    }

    // Remove deleted images, save new ones, set the cover, keep products.image_url = cover
    private function syncImages(Request $request, Product $product): void
    {
        $remove = $request->input('remove_image_ids', []);
        if ($remove) {
            $product->images()->whereIn('id', $remove)->get()->each(function ($img) {
                ImageStore::delete($img->getRawOriginal('url'));
                $img->delete();
            });
        }

        foreach ($request->file('images') ?? [] as $file) {
            $product->images()->create(['url' => ImageStore::upload($file), 'position' => 99]);
        }

        $cover = (int) $request->input('cover_image_id', 0);
        $ordered = $product->images()->get()
            ->sortBy(fn ($img) => $img->id === $cover ? -1 : $img->position)
            ->values();

        foreach ($ordered as $i => $img) {
            $img->update(['position' => $i]);
        }

        $first = $ordered->first();
        $product->update(['image_url' => $first ? $first->getRawOriginal('url') : null]);
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'product';
        $slug = $base;
        $i = 2;

        while (Product::where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $base . '-' . $i++;
        }

        return $slug;
    }
}