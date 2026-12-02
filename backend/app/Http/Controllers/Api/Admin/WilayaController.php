<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Wilaya;
use Illuminate\Http\Request;

class WilayaController extends Controller
{
    public function index()
    {
        return Wilaya::orderBy('code')->get();
    }

    public function update(Request $request, Wilaya $wilaya)
    {
        $data = $request->validate([
            'delivery_price' => 'required|numeric|min:0',
            'is_active'      => 'sometimes|boolean',
        ]);

        $wilaya->update($data);

        return $wilaya;
    }

    // CSV format: header row, then "code,delivery_price" per line.
    public function import(Request $request)
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:1024']);

        $handle = fopen($request->file('file')->getRealPath(), 'r');

        // Excel in French often saves with ";" instead of ","
        $firstLine = fgets($handle);
        rewind($handle);
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';

        $updated = 0;
        $skipped = [];
        $row = 0;

        while (($cols = fgetcsv($handle, 1000, $delimiter)) !== false) {
            $row++;
            if ($row === 1) continue; // header

            $code  = (int) trim($cols[0] ?? '');
            $price = str_replace(',', '.', trim($cols[1] ?? ''));

            if ($code < 1 || !is_numeric($price) || $price < 0) {
                $skipped[] = $row;
                continue;
            }

            Wilaya::where('code', $code)->update(['delivery_price' => $price]) ? $updated++ : $skipped[] = $row;
        }

        fclose($handle);

        return response()->json(['updated' => $updated, 'skipped_rows' => $skipped]);
    }
}