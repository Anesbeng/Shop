<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Each order line remembers the product name at the time of the order
        Schema::table('order_items', function (Blueprint $table) {
            $table->string('product_name', 150)->nullable();
        });

        DB::statement('UPDATE order_items SET product_name = (SELECT name FROM products WHERE products.id = order_items.product_id)');

        // 2. A product can be deleted: its order lines stay, without the link
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['product_id']);
        });

        Schema::table('order_items', function (Blueprint $table) {
            $table->unsignedBigInteger('product_id')->nullable()->change();
            $table->foreign('product_id')->references('id')->on('products')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropColumn('product_name');
        });
    }
};