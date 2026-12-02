<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageStore
{
    public static function upload(UploadedFile $file): string
    {
        $cloud = config('services.cloudinary.cloud_name');

        // Local development: keep using the storage folder
        if (!$cloud) {
            return '/storage/' . $file->store('products', 'public');
        }

        $ts = time();
        $folder = 'products';
        $signature = sha1("folder={$folder}&timestamp={$ts}" . config('services.cloudinary.api_secret'));

        $res = Http::attach('file', fopen($file->getRealPath(), 'r'), $file->getClientOriginalName())
            ->post("https://api.cloudinary.com/v1_1/{$cloud}/image/upload", [
                'api_key'   => config('services.cloudinary.api_key'),
                'timestamp' => $ts,
                'folder'    => $folder,
                'signature' => $signature,
            ]);

        if (!$res->successful()) {
            throw new \RuntimeException('Image upload failed.');
        }

        return $res->json('secure_url');
    }

    public static function delete(?string $url): void
    {
        if (!$url) {
            return;
        }

        if (str_starts_with($url, '/storage/')) {
            Storage::disk('public')->delete(Str::after($url, '/storage/'));
            return;
        }

        $cloud = config('services.cloudinary.cloud_name');
        if (!$cloud || !str_contains($url, 'res.cloudinary.com')) {
            return; // external image (like picsum), nothing to delete
        }

        // .../upload/v123/products/abc.jpg  ->  products/abc
        $publicId = preg_replace('/\.[a-z0-9]+$/i', '', preg_replace('#^.*/upload/(v\d+/)?#', '', $url));
        $ts = time();
        $signature = sha1("public_id={$publicId}&timestamp={$ts}" . config('services.cloudinary.api_secret'));

        Http::asForm()->post("https://api.cloudinary.com/v1_1/{$cloud}/image/destroy", [
            'public_id' => $publicId,
            'api_key'   => config('services.cloudinary.api_key'),
            'timestamp' => $ts,
            'signature' => $signature,
        ]);
    }
}