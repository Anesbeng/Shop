<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\Wilaya;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'customer_name'      => 'required|string|max:100',
            'phone'              => ['required', 'regex:/^0[567][0-9]{8}$/'],
            'wilaya_id'          => 'required|exists:wilayas,id',
            'commune'            => 'required|string|max:100',
            'address'            => 'required|string|max:255',
            'notes'              => 'nullable|string|max:500',
            'items'              => 'required|array|min:1',
            'items.*.variant_id' => 'required|exists:product_variants,id',
            'items.*.quantity'   => 'required|integer|min:1|max:50',
        ], [
            'phone.regex' => 'Phone must be a valid Algerian mobile number (e.g. 0555123456).',
        ]);

        $wilaya = Wilaya::where('id', $data['wilaya_id'])->where('is_active', true)->first();
        if (!$wilaya) {
            abort(422, 'Delivery is not available for this wilaya.');
        }

        $order = DB::transaction(function () use ($data, $wilaya) {
            $subtotal = 0;
            $lines = [];

            foreach ($data['items'] as $item) {
                $variant = ProductVariant::lockForUpdate()->findOrFail($item['variant_id']);
                $product = $variant->product;

                if (!$product->is_active) {
                    abort(422, "{$product->name} is no longer available.");
                }

                if ($variant->stock < $item['quantity']) {
                    $label = $variant->size === 'Unique' ? $product->name : "{$product->name} (size {$variant->size})";
                    abort(422, $variant->stock === 0
                        ? "{$label} is sold out."
                        : "Only {$variant->stock} left for {$label}.");
                }

                $variant->decrement('stock', $item['quantity']);

                $unitPrice = $product->final_price; // discount applied by the server
                $subtotal += $unitPrice * $item['quantity'];

                $lines[] = [
                    'product_id'         => $product->id,
                    'product_variant_id' => $variant->id,
                    'product_name'       => $product->name,
                    'size'               => $variant->size,
                    'quantity'           => $item['quantity'],
                    'unit_price'         => $unitPrice,
                ];
            }

            $delivery = $wilaya->delivery_price;

            $order = Order::create([
                'customer_name' => $data['customer_name'],
                'phone'         => $data['phone'],
                'wilaya_id'     => $wilaya->id,
                'wilaya_name'   => $wilaya->name,
                'commune'       => $data['commune'],
                'address'       => $data['address'],
                'notes'         => $data['notes'] ?? null,
                'subtotal'      => $subtotal,
                'delivery_cost' => $delivery,
                'total'         => $subtotal + $delivery,
            ]);

            $order->items()->createMany($lines);

            return $order;
        });

        return response()->json([
            'message'  => 'Order placed',
            'order_id' => $order->id,
            'total'    => $order->total,
        ], 201);
    }
}