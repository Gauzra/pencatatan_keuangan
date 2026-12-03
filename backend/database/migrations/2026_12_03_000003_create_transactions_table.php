<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('category_id');
            $table->enum('type', ['income', 'expense', 'opening', 'adjusting', 'contribution']);
            $table->enum('status', ['posted', 'reversed'])->default('posted');
            $table->unsignedBigInteger('reversal_of_id')->nullable();
            $table->decimal('amount', 15, 2);
            $table->enum('payment_method', ['cash', 'bank']);
            $table->text('description')->nullable();
            $table->date('transaction_date');
            $table->timestamps();

            $table->unique(['id', 'user_id']);
            $table->index(['user_id', 'transaction_date']);
            $table->foreign(['category_id', 'user_id'])
                ->references(['id', 'user_id'])
                ->on('categories')
                ->restrictOnDelete();
            $table->foreign(['reversal_of_id', 'user_id'])
                ->references(['id', 'user_id'])
                ->on('transactions')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
