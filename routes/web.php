<?php

use App\Http\Controllers\ActionLogController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\DisciplineAdminController;
use App\Http\Controllers\ExpertConsultController;
use App\Http\Controllers\PeerConsultController;
use App\Http\Controllers\PeopleController;
use App\Http\Controllers\ProjectCategoryController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectDisciplineController;
use App\Http\Controllers\ProjectImportController;
use App\Http\Controllers\StageController;
use App\Http\Controllers\TagSchemeController;
use App\Http\Controllers\TaskLevelController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\AdminRouteGroupData;
use App\Http\Middleware\IsAdmin;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::redirect('/', '/tasktrail');

// Staff directory lookups for the people picker and person cards
Route::prefix('people')->as('people.')->middleware(['auth'])->group(function () {
    Route::get('/', [PeopleController::class, 'index'])->name('index');
    Route::get('/{id}', [PeopleController::class, 'show'])->name('show');
    Route::get('/{id}/photo', [PeopleController::class, 'photo'])->name('photo');
});

// App routes
Route::prefix('tasktrail')->as('tasktrail.')->middleware(['auth'])->group(function () {
    Route::get('/', [ProjectController::class, 'index'])->name('index');
    Route::post('/projects/{project}/import', [ProjectImportController::class, 'import'])->name('projects.import');
    Route::resource('/projects', ProjectController::class)->only(['index', 'show']);
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::get('/users/my-profile', [UserController::class, 'me'])->name('users.me');
    Route::get('/users/{id}', [UserController::class, 'show'])->name('users.show');
    Route::get('/users/{id}/toggleTutorial', [UserController::class, 'toggleTutorialStatus']);

    Route::put('/project-disciplines/{project}', [ProjectDisciplineController::class, 'updateBulk'])
        ->name('projectDisciplines.updateBulk');

    Route::post('stage', [StageController::class, 'store'])->name('stage.store');
    Route::delete('stage/{stage}', [StageController::class, 'destroy'])->name('stage.destroy');
    Route::patch('stage/{stage}', [StageController::class, 'update'])->name('stage.update');
    Route::patch('stage/lock/{stage}', [StageController::class, 'lock'])->name('stage.lock');

    Route::post('actionlog/bulk', [ActionLogController::class, 'storeBulk'])->name('actionlog.storeBulk');
    Route::patch('actionlog/bulk', [ActionLogController::class, 'updateBulk'])->name('actionlog.updateBulk');
    Route::post('actionlog', [ActionLogController::class, 'store'])->name('actionlog.store');
    Route::patch('actionlog/{actionLog}', [ActionLogController::class, 'update'])->name('actionlog.update');
    Route::delete('actionlog/bulk', [ActionLogController::class, 'destroyBulk'])->name('actionlog.destroyBulk');
    Route::delete('actionlog/{actionLog}', [ActionLogController::class, 'destroy'])->name('actionlog.destroy');

    Route::resource('expert-consult', ExpertConsultController::class)->only(['store', 'destroy']);
    Route::resource('peer-consult', PeerConsultController::class)->only(['store', 'destroy']);

    Route::post('/projectCategory', [ProjectCategoryController::class, 'addProjectCategory'])->name('projectCategory.store');
    Route::put('/projectCategory/{id}', [ProjectCategoryController::class, 'updateProjectCategory'])
        ->name('projectCategory.update');
    Route::delete('/projectCategory/{id}', [ProjectCategoryController::class, 'deleteProjectCategory'])
        ->name('projectCategory.destroy');

    // task level routes
    Route::delete('tasklevel/{tasklevel}', [TaskLevelController::class, 'destroy'])->name('tasklevel.destroy');
    Route::patch('tasklevel/{tasklevel}', [TaskLevelController::class, 'update'])->name('tasklevel.update');
    Route::post('tasklevel', [TaskLevelController::class, 'store'])->name('tasklevel.store');

    // Favorite projects
    Route::post('/projects/{project}/favorite', [ProjectController::class, 'addFavorite'])->name('projects.favorite.store');
    Route::delete('/projects/{project}/favorite', [ProjectController::class, 'removeFavorite'])->name('projects.favorite.destroy');

    Route::prefix('admin')->as('admin.')->middleware([
        IsAdmin::class,
        AdminRouteGroupData::class,
    ])->group(function () {
        Route::get('', [AdminController::class, 'index'])->name('index');
        Route::get('discipline/{discipline:stub}', [DisciplineAdminController::class, 'index'])
            ->name('discipline.index');
        Route::get('discipline/{discipline:stub}/task-tag-scheme', [TagSchemeController::class, 'create'])
            ->name('discipline.task-tag-scheme.create');
        Route::post('discipline/{discipline:stub}/task-tag-scheme', [TagSchemeController::class, 'store'])->name('discipline.task-tag-scheme.store');
    });

    Route::get('/faqs', function () {
        return Inertia::render('FAQs');
    })->name('faqs');
});
