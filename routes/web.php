<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Route::inertia('/', 'welcome', [
    
    // 'canRegister' => false //Features::enabled(Features::registration()),
// ])->name('home');

Route::redirect('/', '/login', 301);

Route::inertia('/new-employee', 'new-employee')->name('new-employee');


Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('users', [UserController::class, 'index'])->middleware('permission:User,view');
    Route::get('users/create', [UserController::class, 'create'])->middleware('permission:User,create');
    Route::post('users', [UserController::class, 'store'])->middleware('permission:User,create');
    Route::get('users/{user}', [UserController::class, 'show'])->middleware('permission:User,view');
    Route::get('users/{user}/edit', [UserController::class, 'edit'])->middleware('permission:User,edit');
    Route::match(['put', 'patch'], 'users/{user}', [UserController::class, 'update'])->middleware('permission:User,edit');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->middleware('permission:User,delete');

    Route::get('roles', [RoleController::class, 'index'])->middleware('permission:Role,view');
    Route::get('roles/create', [RoleController::class, 'create'])->middleware('permission:Role,create');
    Route::post('roles', [RoleController::class, 'store'])->middleware('permission:Role,create');
    Route::get('roles/{role}', [RoleController::class, 'show'])->middleware('permission:Role,view');
    Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->middleware('permission:Role,edit');
    Route::match(['put', 'patch'], 'roles/{role}', [RoleController::class, 'update'])->middleware('permission:Role,edit');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:Role,delete');
    
    // Employee onboarding flow
    Route::get('/employee/onboarding', [OnboardingController::class, 'index'])->name('employee.onboarding');
    Route::post('/onboarding/store', [OnboardingController::class, 'store'])->name('onboarding.store');
    Route::post('/onboarding/reupload', [OnboardingController::class, 'reupload'])->name('onboarding.reupload');
    Route::post('/onboarding/submit', [OnboardingController::class, 'submit'])->name('onboarding.submit');
    
    // HR verification
    Route::get('/hr/employee-verification', [OnboardingController::class, 'hrIndex'])->name('hr.employee-verification');
    Route::post('/hr/onboardings/{onboarding}/verify', [OnboardingController::class, 'hrVerifyField'])->name('hr.onboarding.verify');
    Route::post('/hr/onboardings/{onboarding}/reject', [OnboardingController::class, 'hrRejectField'])->name('hr.onboarding.reject');
    Route::post('/hr/onboardings/{onboarding}/reupload-toggle', [OnboardingController::class, 'hrToggleReupload'])->name('hr.onboarding.reupload-toggle');
    Route::post('/hr/onboardings/{onboarding}/lock-toggle', [OnboardingController::class, 'hrToggleLock'])->name('hr.onboarding.lock-toggle');

});    

require __DIR__.'/settings.php';