<?php

namespace App\Services\Transactions;

use App\Models\Account;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionJournalService
{
    public function replaceFor(
        Transaction $transaction,
        Category $category,
        string $amount,
        string $paymentMethod,
    ): void {
        $debitAccountId = $category->debit_account_id;
        $creditAccountId = $category->credit_account_id;
        $cashOrBank = Account::query()
            ->whereIn('code', ['1101', '1201'])
            ->pluck('id', 'code');
        $settlementAccountId = $cashOrBank[$paymentMethod === 'bank' ? '1201' : '1101'] ?? null;

        if ($settlementAccountId === null) {
            throw ValidationException::withMessages([
                'payment_method' => ['Akun kas dan bank belum tersedia. Jalankan php artisan db:seed.'],
            ]);
        }

        if (in_array($category->type, ['income', 'opening', 'adjusting', 'contribution'], true)
            && $cashOrBank->contains($debitAccountId)) {
            $debitAccountId = $settlementAccountId;
        } elseif (in_array($category->type, ['expense', 'withdrawal'], true)
            && $cashOrBank->contains($creditAccountId)) {
            $creditAccountId = $settlementAccountId;
        }

        $transaction->journalEntries()->delete();

        DB::table('journal_entries')->insert([
            [
                'user_id' => $transaction->user_id,
                'transaction_id' => $transaction->id,
                'account_id' => $debitAccountId,
                'debit' => $amount,
                'credit' => '0.00',
                'created_at' => now(),
            ],
            [
                'user_id' => $transaction->user_id,
                'transaction_id' => $transaction->id,
                'account_id' => $creditAccountId,
                'debit' => '0.00',
                'credit' => $amount,
                'created_at' => now(),
            ],
        ]);
    }
}
