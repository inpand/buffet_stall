<?php
declare(strict_types=1);

namespace App\Services;

use PDO;
use RuntimeException;

class Database
{
    private static ?PDO $pdo = null;

    public static function connection(): PDO
    {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        $config = require __DIR__ . '/config.php';
        $db = $config['db'];
        $isSqlite = false;

        try {
            $serverDsn = sprintf('mysql:host=%s;port=%d;charset=%s', $db['host'], $db['port'], $db['charset']);
            $pdo = new PDO($serverDsn, $db['user'], $db['pass'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_TIMEOUT => 1,
            ]);

            $dbName = preg_replace('/[^a-zA-Z0-9_]/', '', $db['name']);
            if (getenv('DB_AUTO_SETUP') !== '0') {
                $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            }
            $pdo->exec("USE `{$dbName}`");
        } catch (\PDOException) {
            // MySQL offline: seamlessly fall back to local SQLite so Admin & APIs work without XAMPP MySQL
            $isSqlite = true;
            $sqlitePath = database_path('buffstall.sqlite');
            if (!is_file($sqlitePath)) {
                touch($sqlitePath);
            }
            $pdo = new PDO('sqlite:' . $sqlitePath, null, null, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        }

        self::$pdo = $pdo;
        if (getenv('DB_AUTO_SETUP') !== '0') {
            self::migrate($pdo, $isSqlite);
            self::seed($pdo, $isSqlite);
        }

        return self::$pdo;
    }

    private static function migrate(PDO $pdo, bool $isSqlite = false): void
    {
        if ($isSqlite) {
            $sqliteSql = <<<'SQL'
                CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, full_name TEXT NOT NULL DEFAULT 'Vijay Factory Admin', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS stalls (id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, tag TEXT NOT NULL DEFAULT '2026–27 Model', image TEXT NOT NULL, specs TEXT NOT NULL, grade TEXT NOT NULL, capacity TEXT NOT NULL, price TEXT NOT NULL, is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', stall_type TEXT NOT NULL, notes TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS customizer_quotes (id INTEGER PRIMARY KEY AUTOINCREMENT, catering_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', finish_name TEXT NOT NULL, length_label TEXT NOT NULL, steel_grade TEXT NOT NULL, led_mode TEXT NOT NULL, led_brightness INTEGER NOT NULL DEFAULT 85, include_name_board INTEGER NOT NULL DEFAULT 1, include_induction INTEGER NOT NULL DEFAULT 0, estimated_total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS settings (`key` TEXT PRIMARY KEY, `value` TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS hero_slides (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, subtitle TEXT NOT NULL, badge TEXT NOT NULL DEFAULT 'Featured', image TEXT NOT NULL, is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0);
                CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, city TEXT NOT NULL, model TEXT NOT NULL, quote TEXT NOT NULL, is_active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
                CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL, is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0);
                CREATE TABLE IF NOT EXISTS customizer_finishes (id TEXT PRIMARY KEY, name TEXT NOT NULL, tagline TEXT NOT NULL DEFAULT '', base_price INTEGER NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
            SQL;
            foreach (array_filter(array_map('trim', explode(';', $sqliteSql))) as $stmt) {
                $pdo->exec($stmt);
            }
            return;
        }

        $schemaFile = base_path('database/schema.sql');
        if (is_file($schemaFile)) {
            $sql = (string) file_get_contents($schemaFile);
            foreach (array_filter(array_map('trim', explode(';', $sql))) as $stmt) {
                if ($stmt !== '' && !str_starts_with(strtoupper($stmt), 'CREATE DATABASE') && !str_starts_with(strtoupper($stmt), 'USE ')) {
                    $pdo->exec($stmt);
                }
            }
        }
    }

    private static function seed(PDO $pdo, bool $isSqlite = false): void
    {
        $userCount = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $initialPassword = env('ADMIN_INITIAL_PASSWORD', getenv('ADMIN_INITIAL_PASSWORD') ?: '');
        if ($userCount === 0 && is_string($initialPassword) && trim($initialPassword) !== '') {
            $stmt = $pdo->prepare('INSERT INTO users (username, password_hash, full_name) VALUES (:u, :p, :n)');
            $stmt->execute([
                ':u' => 'admin',
                ':p' => password_hash($initialPassword, PASSWORD_DEFAULT),
                ':n' => 'Vijay Factory Admin',
            ]);
        }

        $stallCount = (int) $pdo->query('SELECT COUNT(*) FROM stalls')->fetchColumn();
        if ($stallCount === 0) {
            $seedFile = base_path('storage/seed_stalls.json');
            if (is_file($seedFile)) {
                $items = json_decode((string) file_get_contents($seedFile), true);
                if (!is_array($items)) {
                    throw new RuntimeException('Invalid seed_stalls.json');
                }
                $stmt = $pdo->prepare(<<<'SQL'
                    INSERT INTO stalls (id, title, category, tag, image, specs, grade, capacity, price, is_active, sort_order)
                    VALUES (:id, :title, :category, :tag, :image, :specs, :grade, :capacity, :price, 1, :sort_order)
                SQL);
                foreach ($items as $idx => $item) {
                    $stmt->execute([
                        ':id' => (string) ($item['id'] ?? ('st-' . ($idx + 1))),
                        ':title' => (string) ($item['title'] ?? ''),
                        ':category' => (string) ($item['category'] ?? '2026_2027'),
                        ':tag' => (string) ($item['tag'] ?? '2026–27 Model'),
                        ':image' => (string) ($item['image'] ?? ''),
                        ':specs' => (string) ($item['specs'] ?? ''),
                        ':grade' => (string) ($item['grade'] ?? ''),
                        ':capacity' => (string) ($item['capacity'] ?? ''),
                        ':price' => (string) ($item['price'] ?? ''),
                        ':sort_order' => $idx + 1,
                    ]);
                }
            }
        }

        $defaults = [
            'brand_name' => 'Vijay Buffet Stall Manufacturing',
            'tagline' => 'Coimbatore Buffet Stall • Trust = Trust',
            'phone' => '+91 88258 35340',
            'whatsapp_number' => '918825835340',
            'address' => 'Ramasamy St, near SIHS Colony Rd, Neelikonampalayam, Coimbatore, Tamil Nadu 641014',
            'instagram_handle' => '@vijay_bufftstall_manufacturing',
        ];
        $insertIgnore = $isSqlite ? 'INSERT OR IGNORE' : 'INSERT IGNORE';
        $stmt = $pdo->prepare($insertIgnore . ' INTO settings (`key`, `value`) VALUES (:k, :v)');
        foreach ($defaults as $k => $v) {
            $stmt->execute([':k' => $k, ':v' => $v]);
        }

        // Seed hero slides, customizer finishes, FAQs, and client reviews
        $siteFile = base_path('storage/seed_site.json');
        $siteData = is_file($siteFile) ? (json_decode((string) file_get_contents($siteFile), true) ?: []) : [];

        if ((int) $pdo->query('SELECT COUNT(*) FROM hero_slides')->fetchColumn() === 0 && !empty($siteData['hero_models'])) {
            $stmt = $pdo->prepare('INSERT INTO hero_slides (title, subtitle, badge, image, is_active, sort_order) VALUES (:t, :s, :b, :i, 1, :o)');
            foreach ($siteData['hero_models'] as $idx => $h) {
                $stmt->execute([
                    ':t' => (string) ($h['title'] ?? ''),
                    ':s' => (string) ($h['subtitle'] ?? ''),
                    ':b' => (string) ($h['badge'] ?? 'Featured'),
                    ':i' => (string) ($h['image'] ?? '/images/stalls/premium_hall.jpg'),
                    ':o' => $idx + 1,
                ]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM customizer_finishes')->fetchColumn() === 0 && !empty($siteData['customizer_finishes'])) {
            $stmt = $pdo->prepare('INSERT INTO customizer_finishes (id, name, tagline, base_price, sort_order) VALUES (:id, :n, :t, :p, :o)');
            foreach ($siteData['customizer_finishes'] as $idx => $f) {
                $stmt->execute([
                    ':id' => (string) ($f['id'] ?? ('fin-' . ($idx + 1))),
                    ':n' => (string) ($f['name'] ?? ''),
                    ':t' => (string) ($f['tagline'] ?? ''),
                    ':p' => (int) ($f['basePrice'] ?? 95000),
                    ':o' => $idx + 1,
                ]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM faqs')->fetchColumn() === 0 && !empty($siteData['faqs'])) {
            $stmt = $pdo->prepare('INSERT INTO faqs (question, answer, is_active, sort_order) VALUES (:q, :a, 1, :o)');
            foreach ($siteData['faqs'] as $idx => $faq) {
                $stmt->execute([
                    ':q' => (string) ($faq['q'] ?? ''),
                    ':a' => (string) ($faq['a'] ?? ''),
                    ':o' => $idx + 1,
                ]);
            }
        }

        if ((int) $pdo->query('SELECT COUNT(*) FROM reviews')->fetchColumn() === 0) {
            $defaultReviews = [
                [
                    'Kishore Catering & Events',
                    'Coimbatore',
                    'Royal Gold Jali + LED Name Board',
                    'The laser-cut jali finish and warm LED glow completely transformed our wedding reception line. Heavy 304 steel top handles full chafing dishes effortlessly.',
                ],
                [
                    'Sri Sai Catering Service',
                    'Chennai • Red Hills',
                    'Hexagonal LED Board & 16 ft Stall',
                    'Delivered on time from Coimbatore with plug-and-play LED wiring and lockable wheels. Setup at the mandapam takes less than 15 minutes.',
                ],
                [
                    'Sree Ragavendra Catering',
                    'Erode & Salem',
                    'Mughal Archway Illuminated Stall',
                    'Direct factory pricing without middlemen, and Vijay’s team customized our catering logo right onto the front archway. Guests keep asking about our counters.',
                ],
            ];
            $stmt = $pdo->prepare('INSERT INTO reviews (name, city, model, quote, is_active) VALUES (:n, :c, :m, :q, 1)');
            foreach ($defaultReviews as $rev) {
                $stmt->execute([':n' => $rev[0], ':c' => $rev[1], ':m' => $rev[2], ':q' => $rev[3]]);
            }
        }
    }
}
