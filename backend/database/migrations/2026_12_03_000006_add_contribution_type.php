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
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution'])->change();
        });

        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution'])->change();
        });

        DB::table('categories')
            ->where('name', 'Setoran Modal')
            ->where('type', 'adjusting')
            ->update(['type' => 'contribution']);

        DB::table('transactions')
            ->where('type', 'adjusting')
            ->whereIn('category_id', DB::table('categories')->select('id')->where('type', 'contribution'))
            ->update(['type' => 'contribution']);
    }

    public function down(): void
    {
        DB::table('transactions')
            ->where('type', 'contribution')
            ->update(['type' => 'adjusting']);

        DB::table('categories')
            ->where('type', 'contribution')
            ->update(['type' => 'adjusting']);

        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting'])->change();
        });

        Schema::table('categories', function (Blueprint $table) {
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting'])->change();
        });
    }
};
