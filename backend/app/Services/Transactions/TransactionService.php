<?php

namespace App\Services\Transactions;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionService
{
    public function __construct(private readonly TransactionJournalService $journal)
    {
    }

    public function paginateFor(User $user): LengthAwarePaginator
    {
        return $user->transactions()
            ->with([
                'category:id,name,type',
                'journalEntries.account:id,code,name,type,normal_balance,classification',
            ])
            ->latest('transaction_date')
            ->latest('id')
            ->paginate(20);
    }

    public function createFor(User $user, array $data): Transaction
    {
        $category = $this->activeCategoryFor($user, $data['category_id']);
        $amount = $this->normalizeAmount($data['amount']);
        $paymentMethod = $data['payment_method'] ?? 'cash';

        $transaction = DB::transaction(function () use ($user, $category, $data, $amount, $paymentMethod): Transaction {
            $transaction = $user->transactions()->create([
                'category_id' => $category->id,
                'type' => $category->type,
                'status' => 'posted',
                'amount' => $amount,
                'payment_method' => $paymentMethod,
                'description' => $data['description'] ?? null,
                'transaction_date' => $data['transaction_date'] ?? now()->toDateString(),
            ]);

            $this->journal->replaceFor($transaction, $category, $amount, $paymentMethod);

            return $transaction;
        });

        return $this->loadForResponse($transaction);
    }

    public function updateFor(User $user, int $transactionId, array $data): Transaction
    {
        $transaction = $user->transactions()->whereKey($transactionId)->firstOrFail();
        $this->ensurePosted($transaction, 'diedit');

        $category = $this->activeCategoryFor($user, $data['category_id']);
        $amount = $this->normalizeAmount($data['amount']);
        $paymentMethod = $data['payment_method'] ?? $transaction->payment_method;

        DB::transaction(function () use ($transaction, $category, $data, $amount, $paymentMethod): void {
            $transaction->update([
                'category_id' => $category->id,
                'type' => $category->type,
                'amount' => $amount,
                'payment_method' => $paymentMethod,
                'description' => $data['description'] ?? null,
                'transaction_date' => $data['transaction_date'],
            ]);

            $this->journal->replaceFor($transaction, $category, $amount, $paymentMethod);
        });

        return $this->loadForResponse($transaction);
    }

    public function deleteFor(User $user, int $transactionId): void
    {
        $transaction = $user->transactions()->whereKey($transactionId)->firstOrFail();
        $this->ensurePosted($transaction, 'dihapus');

        if ($user->transactions()->where('reversal_of_id', $transaction->id)->exists()) {
            throw ValidationException::withMessages([
                'transaction' => ['Transaksi ini sudah memiliki transaksi pembalik dan tidak dapat dihapus.'],
            ]);
        }

        DB::transaction(function () use ($transaction): void {
            $transaction->journalEntries()->delete();
            $transaction->delete();
        });
    }

    public function deleteAllFor(User $user): int
    {
        $deletedCount = $user->transactions()->count();

        DB::transaction(function () use ($user): void {
            DB::table('journal_entries')->where('user_id', $user->id)->delete();
            $user->transactions()->update(['reversal_of_id' => null]);
            $user->transactions()->delete();
        });

        return $deletedCount;
    }

    private function activeCategoryFor(User $user, int|string $categoryId): Category
    {
        return $user->categories()
            ->where('is_active', true)
            ->whereKey($categoryId)
            ->firstOrFail();
    }

    private function normalizeAmount(string|int|float $amount): string
    {
        [$whole, $fraction] = array_pad(explode('.', (string) $amount, 2), 2, '');

        return $whole.'.'.str_pad($fraction, 2, '0');
    }

    private function loadForResponse(Transaction $transaction): Transaction
    {
        return $transaction->load([
            'category:id,name,type',
            'journalEntries.account:id,code,name,type,normal_balance,classification',
        ]);
    }

    private function ensurePosted(Transaction $transaction, string $action): void
    {
        if ($transaction->status !== 'posted') {
            throw ValidationException::withMessages([
                'transaction' => ["Transaksi yang sudah dibalik tidak dapat {$action}."],
            ]);
        }
    }
}
