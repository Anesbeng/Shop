<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\Admin\WilayaController as AdminWilayaController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\WilayaController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\CategoryController;
// Public
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::get('/wilayas', [WilayaController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/health', fn () => response()->json(['ok' => true]));

// Admin
Route::post('/admin/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/categories', [AdminCategoryController::class, 'index']);
Route::post('/categories', [AdminCategoryController::class, 'store']);
Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy']);

    Route::apiResource('products', AdminProductController::class)->except('show');

    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);
    Route::delete('/orders/{order}', [AdminOrderController::class, 'destroy']);

    Route::get('/wilayas', [AdminWilayaController::class, 'index']);
    Route::post('/wilayas/import', [AdminWilayaController::class, 'import']);
    Route::put('/wilayas/{wilaya}', [AdminWilayaController::class, 'update']);
});