<?php

use App\Http\Controllers\Api\Transactions\TransactionController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function (): void {
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::put('/transactions/{transactionId}', [TransactionController::class, 'update']);
    Route::patch('/transactions/{transactionId}', [TransactionController::class, 'update']);
    Route::delete('/transactions', [TransactionController::class, 'destroyAll']);
    Route::delete('/transactions/{transactionId}', [TransactionController::class, 'destroy']);
});
