<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index()
    {
        return Order::with('items.product:id,name')->latest()->paginate(20);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => 'required|in:pending,confirmed,shipped,delivered,cancelled',
        ]);

        $order->update($data);

        return $order;
    }
    public function destroy(Request $request, Order $order)
{
    $restock = $request->boolean('restock');

    DB::transaction(function () use ($order, $restock) {
        if ($restock) {
            // Give the pieces back to the sizes that still exist
            foreach ($order->items as $item) {
                if ($item->product_variant_id) {
                    ProductVariant::where('id', $item->product_variant_id)
                        ->increment('stock', $item->quantity);
                }
            }
        }

        $order->delete(); // its lines are removed with it
    });

    return response()->json(['message' => "Order #{$order->id} deleted."]);
}
}