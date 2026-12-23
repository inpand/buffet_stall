<?php
declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\Database;

class ApiController
{
    public static function json(mixed $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function health(): void
    {
        try {
            $pdo = Database::connection();
            $stallsCount = (int) $pdo->query('SELECT COUNT(*) FROM stalls WHERE is_active = 1')->fetchColumn();
            self::json([
                'ok' => true,
                'service' => 'Vijay Buffet Stall Laravel Backend',
                'php' => PHP_VERSION,
                'db' => 'connected',
                'active_stalls' => $stallsCount,
            ]);
        } catch (\Throwable $e) {
            self::json([
                'ok' => false,
                'service' => 'Vijay Buffet Stall Laravel Backend',
                'php' => PHP_VERSION,
                'db' => 'offline',
                'error' => 'MySQL is offline on 127.0.0.1:3306',
            ], 503);
        }
    }

    public static function getStalls(): void
    {
        $category = trim((string) ($_GET['category'] ?? 'all'));
        $q = trim((string) ($_GET['q'] ?? ''));

        try {
            $pdo = Database::connection();
            $sql = 'SELECT id, title, category, tag, image, specs, grade, capacity, price FROM stalls WHERE is_active = 1';
            $params = [];

            if ($category !== '' && $category !== 'all') {
                $sql .= ' AND category = :category';
                $params[':category'] = $category;
            }
            if ($q !== '') {
                $sql .= ' AND (LOWER(title) LIKE :q OR LOWER(specs) LIKE :q OR LOWER(grade) LIKE :q)';
                $params[':q'] = '%' . strtolower($q) . '%';
            }

            $sql .= ' ORDER BY sort_order ASC, created_at DESC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $stalls = $stmt->fetchAll();

            self::json([
                'ok' => true,
                'count' => count($stalls),
                'stalls' => $stalls,
            ]);
        } catch (\Throwable) {
            $seedFile = base_path('storage/seed_stalls.json');
            $stalls = is_file($seedFile) ? (json_decode((string) file_get_contents($seedFile), true) ?: []) : [];
            if ($category !== '' && $category !== 'all') {
                $stalls = array_values(array_filter($stalls, fn ($s) => ($s['category'] ?? '') === $category));
            }
            if ($q !== '') {
                $ql = strtolower($q);
                $stalls = array_values(array_filter($stalls, fn ($s) =>
                    str_contains(strtolower((string) ($s['title'] ?? '')), $ql)
                    || str_contains(strtolower((string) ($s['specs'] ?? '')), $ql)
                    || str_contains(strtolower((string) ($s['grade'] ?? '')), $ql)
                ));
            }
            self::json([
                'ok' => true,
                'source' => 'seed_fallback',
                'count' => count($stalls),
                'stalls' => $stalls,
            ]);
        }
    }

    public static function getSiteData(): void
    {
        try {
            $pdo = Database::connection();

            $settingsRows = $pdo->query('SELECT `key`, `value` FROM settings')->fetchAll();
            $brand = [];
            foreach ($settingsRows as $row) {
                $brand[$row['key']] = $row['value'];
            }

            $heroSlides = $pdo->query('SELECT id, title, subtitle, badge, image FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')->fetchAll();
            $reviews = $pdo->query('SELECT id, name, city, model, quote FROM reviews WHERE is_active = 1 ORDER BY id DESC')->fetchAll();
            $faqs = $pdo->query('SELECT id, question AS q, answer AS a FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')->fetchAll();
            $finishes = $pdo->query('SELECT id, name, tagline, base_price AS basePrice FROM customizer_finishes ORDER BY sort_order ASC')->fetchAll();

            self::json([
                'ok' => true,
                'brand' => $brand,
                'hero_slides' => $heroSlides,
                'reviews' => $reviews,
                'faqs' => $faqs,
                'customizer_finishes' => $finishes,
            ]);
        } catch (\Throwable) {
            $seedFile = base_path('storage/seed_site.json');
            $seed = is_file($seedFile) ? (json_decode((string) file_get_contents($seedFile), true) ?: []) : [];
            self::json([
                'ok' => true,
                'source' => 'seed_fallback',
                'brand' => $seed['settings'] ?? [],
                'hero_slides' => $seed['hero_slides'] ?? [],
                'reviews' => $seed['reviews'] ?? [],
                'faqs' => $seed['faqs'] ?? [],
                'customizer_finishes' => $seed['customizer_finishes'] ?? [],
            ]);
        }
    }

    public static function createEnquiry(): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input)) {
            $input = $_POST;
        }

        $name = mb_substr(trim((string) ($input['name'] ?? $input['customer_name'] ?? '')), 0, 150);
        $city = mb_substr(trim((string) ($input['city'] ?? '')), 0, 100);
        $phone = mb_substr(trim((string) ($input['phone'] ?? '')), 0, 30);
        $stallType = mb_substr(trim((string) ($input['stallType'] ?? $input['stall_type'] ?? 'General Enquiry')), 0, 160);
        $notes = mb_substr(trim((string) ($input['notes'] ?? '')), 0, 1500);

        if ($name === '') {
            self::json(['ok' => false, 'error' => 'Customer name is required'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(<<<'SQL'
            INSERT INTO enquiries (customer_name, city, phone, stall_type, notes, status)
            VALUES (:name, :city, :phone, :stall_type, :notes, 'New')
        SQL);
        $stmt->execute([
            ':name' => $name,
            ':city' => $city,
            ':phone' => $phone,
            ':stall_type' => $stallType,
            ':notes' => $notes,
        ]);

        self::json([
            'ok' => true,
            'id' => (int) $pdo->lastInsertId(),
            'message' => 'Enquiry saved successfully',
        ], 201);
    }

    public static function createCustomizerQuote(): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($input)) {
            $input = $_POST;
        }

        $finishName = mb_substr(trim((string) ($input['finish_name'] ?? '')), 0, 150);
        $lengthLabel = mb_substr(trim((string) ($input['length_label'] ?? '')), 0, 80);
        $steelGrade = mb_substr(trim((string) ($input['steel_grade'] ?? '')), 0, 100);
        $ledMode = mb_substr(trim((string) ($input['led_mode'] ?? '')), 0, 60);
        $estimatedTotal = (int) ($input['estimated_total'] ?? 0);
        $brightness = max(0, min(100, (int) ($input['led_brightness'] ?? 85)));

        if ($finishName === '' || $lengthLabel === '' || $estimatedTotal <= 0 || $estimatedTotal > 50000000) {
            self::json(['ok' => false, 'error' => 'Invalid customizer quote payload'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(<<<'SQL'
            INSERT INTO customizer_quotes (
                catering_name, phone, finish_name, length_label, steel_grade,
                led_mode, led_brightness, include_name_board, include_induction,
                estimated_total, status
            ) VALUES (
                :catering_name, :phone, :finish_name, :length_label, :steel_grade,
                :led_mode, :led_brightness, :include_name_board, :include_induction,
                :estimated_total, 'New'
            )
        SQL);
        $stmt->execute([
            ':catering_name' => mb_substr(trim((string) ($input['catering_name'] ?? '')), 0, 150),
            ':phone' => mb_substr(trim((string) ($input['phone'] ?? '')), 0, 30),
            ':finish_name' => $finishName,
            ':length_label' => $lengthLabel,
            ':steel_grade' => $steelGrade,
            ':led_mode' => $ledMode,
            ':led_brightness' => $brightness,
            ':include_name_board' => !empty($input['include_name_board']) ? 1 : 0,
            ':include_induction' => !empty($input['include_induction']) ? 1 : 0,
            ':estimated_total' => $estimatedTotal,
        ]);

        self::json([
            'ok' => true,
            'id' => (int) $pdo->lastInsertId(),
            'message' => '3D Customizer quote saved successfully',
        ], 201);
    }
}
