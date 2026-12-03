<?php

namespace App\Http\Controllers\Api\Categories;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $categories = $request->user()->categories()
            ->where('is_active', true)
            ->with(['debitAccount:id,code,name,normal_balance', 'creditAccount:id,code,name,normal_balance'])
            ->orderBy('type')
            ->orderBy('sort_order')
            ->get();

        return response()->json(['data' => $categories]);
    }
}
