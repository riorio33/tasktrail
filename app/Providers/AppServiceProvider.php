<?php

namespace App\Providers;

use App\Contracts\ProjectDirectory;
use App\Contracts\StaffDirectory;
use App\Services\Demo\DemoProjectDirectory;
use App\Services\Demo\DemoStaffDirectory;
use App\Services\ProjectRouteModelService;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(ProjectDirectory::class, DemoProjectDirectory::class);
        $this->app->bind(StaffDirectory::class, DemoStaffDirectory::class);
    }

    public function boot(): void
    {
        Route::bind('project', function ($value) {
            return app(ProjectRouteModelService::class)->getProjectByProjectCode($value);
        });

        JsonResource::withoutWrapping();
    }
}
