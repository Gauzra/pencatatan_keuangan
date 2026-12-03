<?php

namespace App\Services\Dashboard;

use App\Models\Transaction;
use App\Models\User;
use Carbon\CarbonImmutable;

class DashboardSummaryService
{
    public function for(User $user, ?string $from, ?string $to): array
    {
        $trend = [];
        $transactionsQuery = $user->transactions()
            ->where('status', 'posted')
            ->when($from, fn ($query) => $query->whereDate('transaction_date', '>=', $from))
            ->when($to, fn ($query) => $query->whereDate('transaction_date', '<=', $to))
            ->with([
                'category:id,name',
                'journalEntries.account:id,code,name,type',
            ])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id');
        $periodTransactions = $transactionsQuery->get();

        $incomeCents = 0;
        $expenseCents = 0;
        $expenseCategories = [];
        $firstMonth = null;
        $lastMonth = null;

        foreach ($periodTransactions as $transaction) {
            $transactionIncomeCents = 0;
            $transactionExpenseCents = 0;

            foreach ($transaction->journalEntries as $entry) {
                $account = $entry->account;
                $debit = (float) $entry->debit;
                $credit = (float) $entry->credit;

                if ($account?->type === 'income') {
                    $transactionIncomeCents += (int) round(($credit - $debit) * 100);
                } elseif ($account?->type === 'expense') {
                    $transactionExpenseCents += (int) round(($debit - $credit) * 100);
                }
            }

            $date = CarbonImmutable::parse($transaction->transaction_date)->format('Y-m');
            $firstMonth = $firstMonth === null || $date < $firstMonth ? $date : $firstMonth;
            $lastMonth = $lastMonth === null || $date > $lastMonth ? $date : $lastMonth;

            $trend[$date] ??= [
                'key' => $date,
                'label' => CarbonImmutable::parse($transaction->transaction_date)->locale('id')->translatedFormat('M Y'),
                'income_cents' => 0,
                'expense_cents' => 0,
            ];
            $trend[$date]['income_cents'] += $transactionIncomeCents;
            $trend[$date]['expense_cents'] += $transactionExpenseCents;

            $incomeCents += $transactionIncomeCents;
            $expenseCents += $transactionExpenseCents;

            if ($transactionExpenseCents > 0) {
                $name = $transaction->category?->name ?? 'Tanpa kategori';
                $expenseCategories[$name] = ($expenseCategories[$name] ?? 0) + $transactionExpenseCents;
            }
        }

        if ($firstMonth !== null && $lastMonth !== null) {
            $cursor = CarbonImmutable::createFromFormat('!Y-m', $firstMonth);
            $last = CarbonImmutable::createFromFormat('!Y-m', $lastMonth);
            while ($cursor <= $last) {
                $key = $cursor->format('Y-m');
                $trend[$key] ??= [
                    'key' => $key,
                    'label' => $cursor->locale('id')->translatedFormat('M Y'),
                    'income_cents' => 0,
                    'expense_cents' => 0,
                ];
                $cursor = $cursor->addMonth();
            }
            ksort($trend);
        }

        $cashBalanceQuery = Transaction::query()
            ->join('journal_entries', 'journal_entries.transaction_id', '=', 'transactions.id')
            ->join('accounts', 'accounts.id', '=', 'journal_entries.account_id')
            ->where('transactions.user_id', $user->id)
            ->where('journal_entries.user_id', $user->id)
            ->where('transactions.status', 'posted')
            ->whereIn('accounts.code', ['1101', '1201'])
            ->when($to, fn ($query) => $query->whereDate('transactions.transaction_date', '<=', $to))
            ->selectRaw('COALESCE(SUM(journal_entries.debit - journal_entries.credit), 0) as balance');
        $cashBalanceCents = (int) round((float) $cashBalanceQuery->value('balance') * 100);

        $transactions = $periodTransactions->map(fn (Transaction $transaction): array => [
                'id' => $transaction->id,
                'type' => $transaction->type,
                'amount' => (float) $transaction->amount,
                'description' => $transaction->description,
                'transaction_date' => $transaction->transaction_date,
                'category' => ['name' => $transaction->category?->name],
            ]);
        $periodLabel = match (true) {
            $from && $to => CarbonImmutable::parse($from)->locale('id')->translatedFormat('d M Y').' – '.CarbonImmutable::parse($to)->locale('id')->translatedFormat('d M Y'),
            $from => 'Sejak '.CarbonImmutable::parse($from)->locale('id')->translatedFormat('d M Y'),
            $to => 'Sampai '.CarbonImmutable::parse($to)->locale('id')->translatedFormat('d M Y'),
            default => 'Semua tanggal',
        };

        return [
            'period' => [
                'from' => $from,
                'to' => $to,
                'label' => $periodLabel,
            ],
            'totals' => [
                'income' => round($incomeCents / 100, 2),
                'expense' => round($expenseCents / 100, 2),
                'cash_balance' => round($cashBalanceCents / 100, 2),
                'net_profit' => round(($incomeCents - $expenseCents) / 100, 2),
            ],
            'trend' => array_values(array_map(fn (array $item): array => [
                'key' => $item['key'],
                'label' => $item['label'],
                'income' => round($item['income_cents'] / 100, 2),
                'expense' => round($item['expense_cents'] / 100, 2),
            ], $trend)),
            'expense_categories' => collect($expenseCategories)
                ->map(fn (int $amountCents, string $name): array => ['name' => $name, 'amount' => round($amountCents / 100, 2)])
                ->sortByDesc('amount')
                ->take(4)
                ->values(),
            'transactions' => $transactions,
        ];
    }
}
