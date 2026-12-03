<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use App\Services\DefaultCategoryService;

class DefaultCategoriesSeeder extends Seeder
{
    public function run(): void
    {
        $service = app(DefaultCategoryService::class);

        foreach (User::query()->get() as $user) {
            $service->createFor($user);
        }
    }
}
