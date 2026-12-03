<?php

namespace App\Http\Controllers\Api\Dashboard;

use App\Http\Controllers\Controller;
use App\Services\Dashboard\DashboardSummaryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function show(Request $request, DashboardSummaryService $dashboard): JsonResponse
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
        ]);

        if (!empty($filters['from']) && !empty($filters['to']) && $filters['to'] < $filters['from']) {
            return response()->json([
                'message' => 'Tanggal akhir harus sama atau sesudah tanggal mulai.',
                'errors' => ['to' => ['Tanggal akhir harus sama atau sesudah tanggal mulai.']],
            ], 422);
        }

        return response()->json([
            'data' => $dashboard->for($request->user(), $filters['from'] ?? null, $filters['to'] ?? null),
        ]);
    }
}
