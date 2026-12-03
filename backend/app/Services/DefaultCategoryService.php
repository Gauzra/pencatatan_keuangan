<?php

namespace App\Services;

use App\Models\Category;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DefaultCategoryService
{
    private const CATEGORIES = [
        ['Penjualan', 'income', '1101', '4101'],
        ['Pendapatan Layanan', 'income', '1101', '4103'],
        ['Pendapatan Lain-lain', 'income', '1101', '4901'],
        ['Modal Awal', 'opening', '1101', '3101'],
        ['Setoran Modal', 'contribution', '1101', '3102'],
        ['Prive', 'withdrawal', '3301', '1101'],
        ['Harga Pokok Penjualan', 'expense', '5101', '1101'],
        ['Gaji', 'expense', '5201', '1101'],
        ['Sewa', 'expense', '5301', '1101'],
        ['Listrik', 'expense', '5401', '1101'],
        ['Air', 'expense', '5402', '1101'],
        ['Telepon dan Internet', 'expense', '5403', '1101'],
        ['Perlengkapan', 'expense', '5501', '1101'],
        ['Transportasi', 'expense', '5701', '1101'],
        ['Administrasi', 'expense', '5801', '1101'],
        ['Pajak', 'expense', '5802', '1101'],
        ['Beban Lain-lain', 'expense', '5901', '1101'],
    ];

    public function createFor(User $user): void
    {
        $accountIds = DB::table('accounts')->pluck('id', 'code');

        foreach (self::CATEGORIES as $sortOrder => [$name, $type, $debitCode, $creditCode]) {
            if (! isset($accountIds[$debitCode], $accountIds[$creditCode])) {
                throw new RuntimeException('Bagan akun belum diisi. Jalankan php artisan db:seed terlebih dahulu.');
            }

            Category::query()->firstOrCreate(
                ['user_id' => $user->id, 'type' => $type, 'name' => $name],
                [
                    'debit_account_id' => $accountIds[$debitCode],
                    'credit_account_id' => $accountIds[$creditCode],
                    'is_active' => true,
                    'is_default' => true,
                    'sort_order' => $sortOrder + 1,
                    'is_adjustment' => false,
                ],
            );
        }
    }
}
