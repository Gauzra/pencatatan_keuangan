<?php

namespace App\Http\Controllers\Api\Transactions;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Transactions\StoreTransactionRequest;
use App\Http\Requests\Api\Transactions\UpdateTransactionRequest;
use App\Services\Transactions\TransactionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request, TransactionService $transactions): JsonResponse
    {
        return response()->json($transactions->paginateFor($request->user()));
    }

    public function store(
        StoreTransactionRequest $request,
        TransactionService $transactions,
    ): JsonResponse {
        $transaction = $transactions->createFor($request->user(), $request->validated());

        return response()->json(['data' => $transaction], 201);
    }

    public function update(
        UpdateTransactionRequest $request,
        int $transactionId,
        TransactionService $transactions,
    ): JsonResponse {
        $transaction = $transactions->updateFor(
            $request->user(),
            $transactionId,
            $request->validated(),
        );

        return response()->json(['data' => $transaction]);
    }

    public function destroy(
        Request $request,
        int $transactionId,
        TransactionService $transactions,
    ): JsonResponse {
        $transactions->deleteFor($request->user(), $transactionId);

        return response()->json(['message' => 'Transaksi berhasil dihapus.']);
    }

    public function destroyAll(Request $request, TransactionService $transactions): JsonResponse
    {
        $deletedCount = $transactions->deleteAllFor($request->user());

        return response()->json([
            'message' => 'Semua transaksi akun berhasil dihapus.',
            'deleted_count' => $deletedCount,
        ]);
    }
}
