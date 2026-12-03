<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AccountsSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $accounts = [
            ['1101', 'Kas', 'asset', 'debit', false, 'current_asset'],
            ['1201', 'Bank - Rekening Utama', 'asset', 'debit', false, 'current_asset'],
            ['1301', 'Piutang Usaha', 'asset', 'debit', false, 'current_asset'],
            ['1302', 'Piutang Lain-lain', 'asset', 'debit', false, 'current_asset'],
            ['1401', 'Persediaan Barang Dagang', 'asset', 'debit', false, 'current_asset'],
            ['1501', 'Perlengkapan', 'asset', 'debit', false, 'current_asset'],
            ['1601', 'Beban Dibayar di Muka', 'asset', 'debit', false, 'current_asset'],
            ['1701', 'Pendapatan yang Masih Harus Diterima', 'asset', 'debit', false, 'current_asset'],
            ['1801', 'Tanah', 'asset', 'debit', false, 'fixed_asset'],
            ['1802', 'Bangunan', 'asset', 'debit', false, 'fixed_asset'],
            ['1803', 'Kendaraan', 'asset', 'debit', false, 'fixed_asset'],
            ['1804', 'Peralatan', 'asset', 'debit', false, 'fixed_asset'],
            ['1850', 'Akumulasi Penyusutan Bangunan', 'asset', 'credit', true, 'fixed_asset'],
            ['1851', 'Akumulasi Penyusutan Kendaraan', 'asset', 'credit', true, 'fixed_asset'],
            ['1852', 'Akumulasi Penyusutan Peralatan', 'asset', 'credit', true, 'fixed_asset'],
            ['1901', 'Investasi Jangka Panjang', 'asset', 'debit', false, 'non_current_asset'],
            ['1951', 'Hak Paten', 'asset', 'debit', false, 'intangible_asset'],
            ['1952', 'Goodwill', 'asset', 'debit', false, 'intangible_asset'],
            ['1953', 'Lisensi', 'asset', 'debit', false, 'intangible_asset'],
            ['2101', 'Utang Usaha', 'liability', 'credit', false, 'current_liability'],
            ['2102', 'Utang Gaji', 'liability', 'credit', false, 'current_liability'],
            ['2103', 'Utang Pajak', 'liability', 'credit', false, 'current_liability'],
            ['2104', 'Beban yang Masih Harus Dibayar', 'liability', 'credit', false, 'current_liability'],
            ['2105', 'Pendapatan Diterima di Muka', 'liability', 'credit', false, 'current_liability'],
            ['2106', 'Utang PPN Keluaran', 'liability', 'credit', false, 'current_liability'],
            ['2201', 'Utang Bank', 'liability', 'credit', false, 'non_current_liability'],
            ['2202', 'Utang Obligasi', 'liability', 'credit', false, 'non_current_liability'],
            ['2203', 'Utang Hipotek', 'liability', 'credit', false, 'non_current_liability'],
            ['3101', 'Modal Pemilik', 'equity', 'credit', false, 'equity'],
            ['3102', 'Tambahan Modal Disetor', 'equity', 'credit', false, 'equity'],
            ['3201', 'Saldo Laba', 'equity', 'credit', false, 'equity'],
            ['3301', 'Prive Pemilik', 'equity', 'debit', true, 'equity'],
            ['4101', 'Pendapatan Usaha', 'income', 'credit', false, 'operating_income'],
            ['4102', 'Potongan Penjualan', 'income', 'debit', true, 'contra_income'],
            ['4103', 'Pendapatan Layanan', 'income', 'credit', false, 'operating_income'],
            ['4201', 'Pendapatan Bunga', 'income', 'credit', false, 'other_income'],
            ['4202', 'Pendapatan Sewa', 'income', 'credit', false, 'other_income'],
            ['4203', 'Pendapatan Royalti', 'income', 'credit', false, 'other_income'],
            ['4901', 'Pendapatan Lain-lain', 'income', 'credit', false, 'other_income'],
            ['5101', 'Harga Pokok Penjualan', 'expense', 'debit', false, 'cost_of_sales'],
            ['5201', 'Beban Gaji', 'expense', 'debit', false, 'operating_expense'],
            ['5301', 'Beban Sewa', 'expense', 'debit', false, 'operating_expense'],
            ['5401', 'Beban Listrik', 'expense', 'debit', false, 'operating_expense'],
            ['5402', 'Beban Air', 'expense', 'debit', false, 'operating_expense'],
            ['5403', 'Beban Telepon', 'expense', 'debit', false, 'operating_expense'],
            ['5501', 'Beban Perlengkapan', 'expense', 'debit', false, 'operating_expense'],
            ['5601', 'Beban Penyusutan Bangunan', 'expense', 'debit', false, 'operating_expense'],
            ['5602', 'Beban Penyusutan Kendaraan', 'expense', 'debit', false, 'operating_expense'],
            ['5603', 'Beban Penyusutan Peralatan', 'expense', 'debit', false, 'operating_expense'],
            ['5701', 'Beban Transportasi', 'expense', 'debit', false, 'operating_expense'],
            ['5801', 'Beban Administrasi', 'expense', 'debit', false, 'administrative_expense'],
            ['5802', 'Beban Pajak', 'expense', 'debit', false, 'tax_expense'],
            ['5803', 'Beban Internet', 'expense', 'debit', false, 'operating_expense'],
            ['5901', 'Beban Lain-lain', 'expense', 'debit', false, 'other_expense'],
        ];

        foreach ($accounts as [$code, $name, $type, $normalBalance, $isContra, $classification]) {
            DB::table('accounts')->updateOrInsert(
                ['code' => $code],
                [
                    'name' => $name,
                    'type' => $type,
                    'normal_balance' => $normalBalance,
                    'is_contra' => $isContra,
                    'classification' => $classification,
                    'is_system' => true,
                    'updated_at' => $now,
                    'created_at' => $now,
                ],
            );
        }
    }
}
