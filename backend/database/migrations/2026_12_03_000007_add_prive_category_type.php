<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution', 'withdrawal'])->change();
        });

        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution', 'withdrawal'])->change();
        });

        $accountIds = DB::table('accounts')->whereIn('code', ['1101', '3301'])->pluck('id', 'code');
        if (!$accountIds->has('1101') || !$accountIds->has('3301')) {
            return;
        }

        $now = now();
        foreach (DB::table('users')->pluck('id') as $userId) {
            DB::table('categories')->updateOrInsert(
                ['user_id' => $userId, 'type' => 'withdrawal', 'name' => 'Prive'],
                [
                    'debit_account_id' => $accountIds['3301'],
                    'credit_account_id' => $accountIds['1101'],
                    'is_active' => true,
                    'is_default' => true,
                    'sort_order' => 17,
                    'is_adjustment' => false,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            );
        }
    }

    public function down(): void
    {
        DB::table('transactions')->where('type', 'withdrawal')->update(['type' => 'adjusting']);
        DB::table('categories')->where('type', 'withdrawal')->update(['type' => 'adjusting']);

        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution'])->change();
        });

        Schema::table('categories', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution'])->change();
        });
    }
};
