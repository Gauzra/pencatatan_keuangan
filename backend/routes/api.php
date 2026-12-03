<?php

use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function (): void {
    require __DIR__.'/api/auth.php';
    require __DIR__.'/api/categories.php';
    require __DIR__.'/api/dashboard.php';
    require __DIR__.'/api/transactions.php';
    require __DIR__.'/api/reports.php';
});
