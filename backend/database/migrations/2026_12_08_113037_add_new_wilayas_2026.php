<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    // Official numbers: presidential decree n° 26-206 of 25 May 2026 (Journal officiel n° 40)
    private array $new = [
        59 => 'Aflou',
        60 => 'Barika',
        61 => 'El Kantara',
        62 => 'Bir El Ater',
        63 => 'El Aricha',
        64 => 'Ksar Chellala',
        65 => 'Aïn Oussara',
        66 => 'Messaad',
        67 => 'Ksar El Boukhari',
        68 => 'Bou Saâda',
        69 => 'El Abiodh Sidi Cheikh',
    ];

    public function up(): void
    {
        $rows = [];
        foreach ($this->new as $code => $name) {
            $rows[] = [
                'code'           => $code,
                'name'           => $name,
                'delivery_price' => 600, // default: set the real price in Admin > Delivery costs
                'is_active'      => true,
                'created_at'     => now(),
                'updated_at'     => now(),
            ];
        }

        // Skips any code that already exists
        DB::table('wilayas')->insertOrIgnore($rows);
    }

    public function down(): void
    {
        DB::table('wilayas')->whereIn('code', array_keys($this->new))->delete();
    }
};