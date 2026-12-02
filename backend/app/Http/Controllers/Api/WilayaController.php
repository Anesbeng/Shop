<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wilaya;

class WilayaController extends Controller
{
    public function index()
    {
        return Wilaya::where('is_active', true)
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'delivery_price']);
    }
}