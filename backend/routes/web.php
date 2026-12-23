<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

// Safe static file helper for /uploads/* and /images/*
$serveSafeImage = static function (string $baseDir, string $relativePath) {
    $baseReal = realpath($baseDir);
    if ($baseReal === false) {
        abort(404);
    }
    $targetReal = realpath($baseReal . DIRECTORY_SEPARATOR . ltrim($relativePath, '/\\'));
    if ($targetReal === false || !str_starts_with($targetReal, $baseReal . DIRECTORY_SEPARATOR) || !is_file($targetReal)) {
        abort(404);
    }
    $ext = strtolower(pathinfo($targetReal, PATHINFO_EXTENSION));
    $allowedMimes = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'svg' => 'image/svg+xml',
    ];
    if (!isset($allowedMimes[$ext])) {
        abort(403);
    }
    return response()->file($targetReal, [
        'Content-Type' => $allowedMimes[$ext],
        'Cache-Control' => 'public, max-age=86400',
    ]);
};

Route::get('/uploads/{path}', fn (string $path) => $serveSafeImage(public_path('uploads'), $path))->where('path', '.*');
Route::get('/images/{path}', fn (string $path) => $serveSafeImage(dirname(base_path()) . '/frontend/public/images', $path))->where('path', '.*');

// CORS Preflight for /api/*
Route::options('/api/{any}', function () {
    return response('', 204, [
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers' => 'Content-Type',
    ]);
})->where('any', '.*');

// Public JSON API Routes
Route::get('/api/health', fn () => ApiController::health());
Route::get('/api/stalls', fn () => ApiController::getStalls());
Route::get('/api/site-data', fn () => ApiController::getSiteData());
Route::post('/api/enquiries', fn () => ApiController::createEnquiry());
Route::post('/api/customizer-quotes', fn () => ApiController::createCustomizerQuote());

// Admin Panel Routes
Route::get('/', fn () => AdminController::dashboard());
Route::get('/admin', fn () => AdminController::dashboard());
Route::get('/admin/login', fn () => AdminController::loginForm());
Route::post('/admin/login', fn () => AdminController::loginSubmit());
Route::get('/admin/logout', fn () => AdminController::logout());

Route::get('/admin/stalls', fn () => AdminController::stalls());
Route::post('/admin/stalls/save', fn () => AdminController::saveStall());
Route::post('/admin/stalls/toggle', fn () => AdminController::toggleStall());
Route::post('/admin/stalls/delete', fn () => AdminController::deleteStall());

Route::get('/admin/site', fn () => AdminController::siteManager());
Route::post('/admin/site/hero/save', fn () => AdminController::saveHeroSlide());
Route::post('/admin/site/hero/toggle', fn () => AdminController::toggleHeroSlide());
Route::post('/admin/site/hero/delete', fn () => AdminController::deleteHeroSlide());
Route::post('/admin/site/finishes/save', fn () => AdminController::saveFinishes());

Route::get('/admin/content', fn () => AdminController::contentManager());
Route::post('/admin/content/review/save', fn () => AdminController::saveReview());
Route::post('/admin/content/review/toggle', fn () => AdminController::toggleReview());
Route::post('/admin/content/review/delete', fn () => AdminController::deleteReview());
Route::post('/admin/content/faq/save', fn () => AdminController::saveFaq());
Route::post('/admin/content/faq/delete', fn () => AdminController::deleteFaq());

Route::get('/admin/enquiries', fn () => AdminController::enquiries());
Route::post('/admin/enquiries/status', fn () => AdminController::updateEnquiryStatus());

Route::get('/admin/quotes', fn () => AdminController::quotes());
Route::post('/admin/quotes/status', fn () => AdminController::updateQuoteStatus());

Route::get('/admin/settings', fn () => AdminController::settings());
Route::post('/admin/settings', fn () => AdminController::settings());
