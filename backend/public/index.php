<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Database.php';
require_once dirname(__DIR__) . '/app/Auth.php';
require_once dirname(__DIR__) . '/app/ApiController.php';
require_once dirname(__DIR__) . '/app/AdminController.php';

use App\AdminController;
use App\ApiController;

// Global security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-XSS-Protection: 1; mode=block');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$uri = rtrim($uri, '/') ?: '/';

// Helper for safe static file serving with path-traversal protection
$serveSafeImage = static function (string $baseDir, string $relativePath): void {
    $baseReal = realpath($baseDir);
    if ($baseReal === false) {
        return;
    }
    $targetReal = realpath($baseReal . DIRECTORY_SEPARATOR . ltrim($relativePath, '/\\'));
    if ($targetReal === false || !str_starts_with($targetReal, $baseReal . DIRECTORY_SEPARATOR) || !is_file($targetReal)) {
        return;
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
        http_response_code(403);
        exit;
    }
    header('Content-Type: ' . $allowedMimes[$ext]);
    header('Cache-Control: public, max-age=86400');
    readfile($targetReal);
    exit;
};

// Handle CORS preflight for API
if ($method === 'OPTIONS' && str_starts_with($uri, '/api')) {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(204);
    exit;
}

// Serve static uploaded files & shared frontend public images safely
if (str_starts_with($uri, '/uploads/')) {
    $serveSafeImage(__DIR__ . '/uploads', substr($uri, strlen('/uploads/')));
}
if (str_starts_with($uri, '/images/')) {
    $serveSafeImage(dirname(__DIR__, 2) . '/frontend/public/images', substr($uri, strlen('/images/')));
}

try {
    // API Routes
    if ($uri === '/api/health' && $method === 'GET') {
        ApiController::health();
    }
    if ($uri === '/api/stalls' && $method === 'GET') {
        ApiController::getStalls();
    }
    if ($uri === '/api/site-data' && $method === 'GET') {
        ApiController::getSiteData();
    }
    if ($uri === '/api/enquiries' && $method === 'POST') {
        ApiController::createEnquiry();
    }
    if ($uri === '/api/customizer-quotes' && $method === 'POST') {
        ApiController::createCustomizerQuote();
    }

    // Admin Routes
    if ($uri === '/' || $uri === '/admin') {
        AdminController::dashboard();
    }
    if ($uri === '/admin/login' && $method === 'GET') {
        AdminController::loginForm();
    }
    if ($uri === '/admin/login' && $method === 'POST') {
        AdminController::loginSubmit();
    }
    if ($uri === '/admin/logout') {
        AdminController::logout();
    }

    if ($uri === '/admin/stalls' && $method === 'GET') {
        AdminController::stalls();
    }
    if ($uri === '/admin/stalls/save' && $method === 'POST') {
        AdminController::saveStall();
    }
    if ($uri === '/admin/stalls/toggle' && $method === 'POST') {
        AdminController::toggleStall();
    }
    if ($uri === '/admin/stalls/delete' && $method === 'POST') {
        AdminController::deleteStall();
    }

    if ($uri === '/admin/enquiries' && $method === 'GET') {
        AdminController::enquiries();
    }
    if ($uri === '/admin/enquiries/status' && $method === 'POST') {
        AdminController::updateEnquiryStatus();
    }
    if ($uri === '/admin/enquiries/delete' && $method === 'POST') {
        AdminController::deleteEnquiry();
    }

    if ($uri === '/admin/quotes' && $method === 'GET') {
        AdminController::quotes();
    }
    if ($uri === '/admin/quotes/status' && $method === 'POST') {
        AdminController::updateQuoteStatus();
    }

    if ($uri === '/admin/settings' && $method === 'GET') {
        AdminController::settings();
    }
    if ($uri === '/admin/settings' && $method === 'POST') {
        AdminController::saveSettings();
    }

    if ($uri === '/admin/site' && $method === 'GET') {
        AdminController::siteManager();
    }
    if ($uri === '/admin/site/hero/save' && $method === 'POST') {
        AdminController::saveHeroSlide();
    }
    if ($uri === '/admin/site/hero/toggle' && $method === 'POST') {
        AdminController::toggleHeroSlide();
    }
    if ($uri === '/admin/site/hero/delete' && $method === 'POST') {
        AdminController::deleteHeroSlide();
    }
    if ($uri === '/admin/site/finishes/save' && $method === 'POST') {
        AdminController::saveFinishes();
    }

    if ($uri === '/admin/content' && $method === 'GET') {
        AdminController::contentManager();
    }
    if ($uri === '/admin/content/review/save' && $method === 'POST') {
        AdminController::saveReview();
    }
    if ($uri === '/admin/content/review/toggle' && $method === 'POST') {
        AdminController::toggleReview();
    }
    if ($uri === '/admin/content/review/delete' && $method === 'POST') {
        AdminController::deleteReview();
    }
    if ($uri === '/admin/content/faq/save' && $method === 'POST') {
        AdminController::saveFaq();
    }
    if ($uri === '/admin/content/faq/toggle' && $method === 'POST') {
        AdminController::toggleFaq();
    }
    if ($uri === '/admin/content/faq/delete' && $method === 'POST') {
        AdminController::deleteFaq();
    }

    http_response_code(404);
    echo '404 Not Found';
} catch (\Throwable $e) {
    error_log('[Buffstall Backend Error] ' . $e->getMessage());
    if (str_starts_with($uri, '/api')) {
        ApiController::json(['ok' => false, 'error' => 'Internal server error'], 500);
    }
    http_response_code(500);
    echo 'Internal Server Error';
}
