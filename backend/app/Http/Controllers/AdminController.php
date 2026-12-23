<?php
declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\Auth;
use App\Services\Database;

class AdminController
{
    private static function render(string $view, array $data = []): void
    {
        $settings = [];
        try {
            $pdo = Database::connection();
            $settingsRows = $pdo->query('SELECT `key`, `value` FROM settings')->fetchAll();
            foreach ($settingsRows as $row) {
                $settings[$row['key']] = $row['value'];
            }
        } catch (\Throwable $e) {
            if ($view !== 'login') {
                throw $e;
            }
        }

        extract($data, EXTR_SKIP);
        $currentUser = Auth::user();
        $csrfToken = Auth::csrfToken();
        $flash = $_SESSION['flash'] ?? null;
        unset($_SESSION['flash']);

        $viewFile = resource_path('views/admin/' . $view . '.php');
        if ($view === 'login') {
            require $viewFile;
            exit;
        }

        ob_start();
        require $viewFile;
        $content = ob_get_clean();

        require resource_path('views/admin/layout.php');
        exit;
    }

    private static function setFlash(string $type, string $message): void
    {
        Auth::startSession();
        $_SESSION['flash'] = ['type' => $type, 'message' => $message];
    }

    private static function checkCsrfOrRedirect(string $redirect): void
    {
        if (!Auth::verifyCsrf($_POST['_csrf'] ?? null)) {
            self::setFlash('error', 'Invalid security token. Please try again.');
            header('Location: ' . $redirect);
            exit;
        }
    }

    public static function loginForm(): void
    {
        if (Auth::check()) {
            header('Location: /admin');
            exit;
        }
        self::render('login', ['pageTitle' => 'Admin Login']);
    }

    public static function loginSubmit(): void
    {
        self::checkCsrfOrRedirect('/admin/login');
        $username = (string) ($_POST['username'] ?? '');
        $password = (string) ($_POST['password'] ?? '');

        if (Auth::attempt($username, $password)) {
            self::setFlash('success', 'Welcome back to Vijay Admin Studio.');
            header('Location: /admin');
            exit;
        }

        self::setFlash('error', 'Invalid username or password.');
        header('Location: /admin/login');
        exit;
    }

    public static function logout(): void
    {
        Auth::logout();
        header('Location: /admin/login');
        exit;
    }

    public static function dashboard(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();

        $stats = [
            'total_stalls' => (int) $pdo->query('SELECT COUNT(*) FROM stalls')->fetchColumn(),
            'active_stalls' => (int) $pdo->query('SELECT COUNT(*) FROM stalls WHERE is_active = 1')->fetchColumn(),
            'new_enquiries' => (int) $pdo->query("SELECT COUNT(*) FROM enquiries WHERE status = 'New'")->fetchColumn(),
            'total_enquiries' => (int) $pdo->query('SELECT COUNT(*) FROM enquiries')->fetchColumn(),
            'new_quotes' => (int) $pdo->query("SELECT COUNT(*) FROM customizer_quotes WHERE status = 'New'")->fetchColumn(),
            'total_quotes' => (int) $pdo->query('SELECT COUNT(*) FROM customizer_quotes')->fetchColumn(),
        ];

        $recentEnquiries = $pdo->query('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 5')->fetchAll();
        $recentQuotes = $pdo->query('SELECT * FROM customizer_quotes ORDER BY created_at DESC, id DESC LIMIT 5')->fetchAll();

        self::render('dashboard', [
            'pageTitle' => 'Dashboard',
            'activeNav' => 'dashboard',
            'stats' => $stats,
            'recentEnquiries' => $recentEnquiries,
            'recentQuotes' => $recentQuotes,
        ]);
    }

    public static function stalls(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();

        $editId = trim((string) ($_GET['edit'] ?? ''));
        $editStall = null;
        if ($editId !== '') {
            $stmt = $pdo->prepare('SELECT * FROM stalls WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $editId]);
            $editStall = $stmt->fetch() ?: null;
        }

        $q = trim((string) ($_GET['q'] ?? ''));
        $cat = trim((string) ($_GET['category'] ?? 'all'));

        $sql = 'SELECT * FROM stalls WHERE 1=1';
        $params = [];
        if ($cat !== '' && $cat !== 'all') {
            $sql .= ' AND category = :cat';
            $params[':cat'] = $cat;
        }
        if ($q !== '') {
            $sql .= ' AND (LOWER(title) LIKE :q OR LOWER(specs) LIKE :q OR LOWER(grade) LIKE :q)';
            $params[':q'] = '%' . strtolower($q) . '%';
        }
        $sql .= ' ORDER BY sort_order ASC, created_at DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $stalls = $stmt->fetchAll();

        self::render('stalls', [
            'pageTitle' => 'Stall Catalog Manager',
            'activeNav' => 'stalls',
            'stalls' => $stalls,
            'editStall' => $editStall,
            'searchQ' => $q,
            'filterCat' => $cat,
        ]);
    }

    public static function saveStall(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/stalls');

        $pdo = Database::connection();
        $existingId = trim((string) ($_POST['existing_id'] ?? ''));
        $title = trim((string) ($_POST['title'] ?? ''));
        $category = trim((string) ($_POST['category'] ?? '2026_2027'));
        $tag = trim((string) ($_POST['tag'] ?? '2026–27 Model'));
        $specs = trim((string) ($_POST['specs'] ?? ''));
        $grade = trim((string) ($_POST['grade'] ?? ''));
        $capacity = trim((string) ($_POST['capacity'] ?? ''));
        $price = trim((string) ($_POST['price'] ?? ''));
        $isActive = !empty($_POST['is_active']) ? 1 : 0;
        $imagePath = trim((string) ($_POST['image_url'] ?? ''));

        if ($title === '' || $price === '') {
            self::setFlash('error', 'Stall title and price are required.');
            header('Location: /admin/stalls');
            exit;
        }

        // Validate image URL against safe schemes
        if ($imagePath !== '' && !str_starts_with($imagePath, '/images/') && !str_starts_with($imagePath, '/uploads/') && !preg_match('#^https://#i', $imagePath)) {
            $imagePath = '/images/stalls/premium_hall.jpg';
        }

        // Handle uploaded stall image with strict MIME + size validation (max 5MB)
        if (!empty($_FILES['image_file']['tmp_name']) && $_FILES['image_file']['error'] === UPLOAD_ERR_OK) {
            if ((int) $_FILES['image_file']['size'] <= 5 * 1024 * 1024) {
                $finfo = new \finfo(FILEINFO_MIME_TYPE);
                $mime = (string) $finfo->file($_FILES['image_file']['tmp_name']);
                $mimeToExt = [
                    'image/jpeg' => 'jpg',
                    'image/png' => 'png',
                    'image/webp' => 'webp',
                ];
                if (isset($mimeToExt[$mime])) {
                    $uploadDir = public_path('uploads/stalls');
                    if (!is_dir($uploadDir)) {
                        mkdir($uploadDir, 0775, true);
                    }
                    $filename = 'stall_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $mimeToExt[$mime];
                    if (move_uploaded_file($_FILES['image_file']['tmp_name'], $uploadDir . '/' . $filename)) {
                        $imagePath = '/uploads/stalls/' . $filename;
                    }
                }
            }
        }

        if ($imagePath === '') {
            $imagePath = '/images/stalls/premium_hall.jpg';
        }

        if ($existingId !== '') {
            $stmt = $pdo->prepare(<<<'SQL'
                UPDATE stalls
                SET title = :title, category = :category, tag = :tag, image = :image,
                    specs = :specs, grade = :grade, capacity = :capacity, price = :price,
                    is_active = :is_active, updated_at = CURRENT_TIMESTAMP
                WHERE id = :id
            SQL);
            $stmt->execute([
                ':id' => $existingId,
                ':title' => $title,
                ':category' => $category,
                ':tag' => $tag,
                ':image' => $imagePath,
                ':specs' => $specs,
                ':grade' => $grade,
                ':capacity' => $capacity,
                ':price' => $price,
                ':is_active' => $isActive,
            ]);
            self::setFlash('success', "Updated stall \"{$title}\".");
        } else {
            $nextSort = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM stalls')->fetchColumn();
            $newId = 'st-' . time() . '-' . random_int(10, 99);
            $stmt = $pdo->prepare(<<<'SQL'
                INSERT INTO stalls (id, title, category, tag, image, specs, grade, capacity, price, is_active, sort_order)
                VALUES (:id, :title, :category, :tag, :image, :specs, :grade, :capacity, :price, :is_active, :sort_order)
            SQL);
            $stmt->execute([
                ':id' => $newId,
                ':title' => $title,
                ':category' => $category,
                ':tag' => $tag,
                ':image' => $imagePath,
                ':specs' => $specs,
                ':grade' => $grade,
                ':capacity' => $capacity,
                ':price' => $price,
                ':is_active' => $isActive,
                ':sort_order' => $nextSort,
            ]);
            self::setFlash('success', "Added new stall \"{$title}\" to catalog.");
        }

        header('Location: /admin/stalls');
        exit;
    }

    public static function toggleStall(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/stalls');
        $id = trim((string) ($_POST['id'] ?? ''));
        if ($id !== '') {
            $pdo = Database::connection();
            $pdo->prepare("UPDATE stalls SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END, updated_at = CURRENT_TIMESTAMP WHERE id = :id")
                ->execute([':id' => $id]);
            self::setFlash('success', 'Stall visibility updated.');
        }
        header('Location: /admin/stalls');
        exit;
    }

    public static function deleteStall(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/stalls');
        $id = trim((string) ($_POST['id'] ?? ''));
        if ($id !== '') {
            $pdo = Database::connection();
            $pdo->prepare('DELETE FROM stalls WHERE id = :id')->execute([':id' => $id]);
            self::setFlash('success', 'Stall deleted from catalog.');
        }
        header('Location: /admin/stalls');
        exit;
    }

    public static function enquiries(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();
        $statusFilter = trim((string) ($_GET['status'] ?? 'all'));

        $sql = 'SELECT * FROM enquiries';
        $params = [];
        if ($statusFilter !== '' && $statusFilter !== 'all') {
            $sql .= ' WHERE status = :status';
            $params[':status'] = $statusFilter;
        }
        $sql .= ' ORDER BY created_at DESC, id DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        self::render('enquiries', [
            'pageTitle' => 'Factory Enquiries',
            'activeNav' => 'enquiries',
            'enquiries' => $stmt->fetchAll(),
            'statusFilter' => $statusFilter,
        ]);
    }

    public static function updateEnquiryStatus(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/enquiries');
        $id = (int) ($_POST['id'] ?? 0);
        $status = trim((string) ($_POST['status'] ?? 'New'));
        if ($id > 0 && in_array($status, ['New', 'Contacted', 'Quoted', 'Closed'], true)) {
            $pdo = Database::connection();
            $pdo->prepare('UPDATE enquiries SET status = :s WHERE id = :id')->execute([':s' => $status, ':id' => $id]);
            self::setFlash('success', "Enquiry #{$id} marked as {$status}.");
        }
        header('Location: /admin/enquiries');
        exit;
    }

    public static function deleteEnquiry(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/enquiries');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('DELETE FROM enquiries WHERE id = :id')->execute([':id' => $id]);
            self::setFlash('success', "Enquiry #{$id} removed.");
        }
        header('Location: /admin/enquiries');
        exit;
    }

    public static function quotes(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();
        $quotes = $pdo->query('SELECT * FROM customizer_quotes ORDER BY created_at DESC, id DESC')->fetchAll();

        self::render('quotes', [
            'pageTitle' => '3D Customizer Quotes',
            'activeNav' => 'quotes',
            'quotes' => $quotes,
        ]);
    }

    public static function updateQuoteStatus(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/quotes');
        $id = (int) ($_POST['id'] ?? 0);
        $status = trim((string) ($_POST['status'] ?? 'New'));
        if ($id > 0 && in_array($status, ['New', 'Reviewed', 'Sent', 'Closed'], true)) {
            Database::connection()->prepare('UPDATE customizer_quotes SET status = :s WHERE id = :id')
                ->execute([':s' => $status, ':id' => $id]);
            self::setFlash('success', "3D Quote #{$id} marked as {$status}.");
        }
        header('Location: /admin/quotes');
        exit;
    }

    public static function settings(): void
    {
        Auth::requireAuth();
        self::render('settings', [
            'pageTitle' => 'Brand & Admin Settings',
            'activeNav' => 'settings',
        ]);
    }

    public static function saveSettings(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/settings');
        $pdo = Database::connection();

        $keys = ['brand_name', 'tagline', 'phone', 'whatsapp_number', 'address', 'instagram_handle'];
        $stmt = $pdo->prepare('REPLACE INTO settings (`key`, `value`) VALUES (:k, :v)');
        foreach ($keys as $key) {
            if (isset($_POST[$key])) {
                $stmt->execute([':k' => $key, ':v' => trim((string) $_POST[$key])]);
            }
        }

        $newPass = (string) ($_POST['new_password'] ?? '');
        if ($newPass !== '') {
            if (strlen($newPass) < 6) {
                self::setFlash('error', 'New password must be at least 6 characters.');
                header('Location: /admin/settings');
                exit;
            }
            $user = Auth::user();
            $pdo->prepare('UPDATE users SET password_hash = :h WHERE id = :id')->execute([
                ':h' => password_hash($newPass, PASSWORD_DEFAULT),
                ':id' => $user['id'],
            ]);
        }

        self::setFlash('success', 'Settings saved successfully.');
        header('Location: /admin/settings');
        exit;
    }

    public static function siteManager(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();
        $heroSlides = $pdo->query('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC')->fetchAll();
        $finishes = $pdo->query('SELECT * FROM customizer_finishes ORDER BY sort_order ASC')->fetchAll();

        self::render('site_manager', [
            'pageTitle' => 'Home Hero Slides & 3D Finishes',
            'activeNav' => 'site',
            'heroSlides' => $heroSlides,
            'finishes' => $finishes,
        ]);
    }

    public static function saveHeroSlide(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/site');
        $pdo = Database::connection();

        $title = trim((string) ($_POST['title'] ?? ''));
        $subtitle = trim((string) ($_POST['subtitle'] ?? ''));
        $badge = trim((string) ($_POST['badge'] ?? 'Featured'));
        $imagePath = trim((string) ($_POST['image_url'] ?? '/images/stalls/premium_hall.jpg'));

        if ($title === '') {
            self::setFlash('error', 'Hero slide title is required.');
            header('Location: /admin/site');
            exit;
        }

        if ($imagePath !== '' && !str_starts_with($imagePath, '/images/') && !str_starts_with($imagePath, '/uploads/') && !preg_match('#^https://#i', $imagePath)) {
            $imagePath = '/images/stalls/premium_hall.jpg';
        }

        if (!empty($_FILES['image_file']['tmp_name']) && $_FILES['image_file']['error'] === UPLOAD_ERR_OK && (int) $_FILES['image_file']['size'] <= 5 * 1024 * 1024) {
            $finfo = new \finfo(FILEINFO_MIME_TYPE);
            $mime = (string) $finfo->file($_FILES['image_file']['tmp_name']);
            $mimeToExt = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
            if (isset($mimeToExt[$mime])) {
                $uploadDir = public_path('uploads/hero');
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0775, true);
                }
                $filename = 'hero_' . date('Ymd_His') . '_' . bin2hex(random_bytes(3)) . '.' . $mimeToExt[$mime];
                if (move_uploaded_file($_FILES['image_file']['tmp_name'], $uploadDir . '/' . $filename)) {
                    $imagePath = '/uploads/hero/' . $filename;
                }
            }
        }

        $nextOrder = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM hero_slides')->fetchColumn();
        $stmt = $pdo->prepare('INSERT INTO hero_slides (title, subtitle, badge, image, is_active, sort_order) VALUES (:t, :s, :b, :i, 1, :o)');
        $stmt->execute([':t' => $title, ':s' => $subtitle, ':b' => $badge, ':i' => $imagePath, ':o' => $nextOrder]);

        self::setFlash('success', "Added hero slide \"{$title}\".");
        header('Location: /admin/site');
        exit;
    }

    public static function toggleHeroSlide(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/site');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('UPDATE hero_slides SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = :id')
                ->execute([':id' => $id]);
            self::setFlash('success', 'Hero slide visibility updated.');
        }
        header('Location: /admin/site');
        exit;
    }

    public static function deleteHeroSlide(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/site');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('DELETE FROM hero_slides WHERE id = :id')->execute([':id' => $id]);
            self::setFlash('success', 'Hero slide removed.');
        }
        header('Location: /admin/site');
        exit;
    }

    public static function saveFinishes(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/site');
        $pdo = Database::connection();
        $prices = $_POST['base_price'] ?? [];
        $names = $_POST['name'] ?? [];
        $stmt = $pdo->prepare('UPDATE customizer_finishes SET name = :n, base_price = :p WHERE id = :id');
        foreach ($prices as $id => $price) {
            $p = max(10000, (int) $price);
            $n = trim((string) ($names[$id] ?? ''));
            if ($n !== '') {
                $stmt->execute([':id' => (string) $id, ':n' => $n, ':p' => $p]);
            }
        }
        self::setFlash('success', '3D Customizer finish pricing updated.');
        header('Location: /admin/site');
        exit;
    }

    public static function contentManager(): void
    {
        Auth::requireAuth();
        $pdo = Database::connection();
        $reviews = $pdo->query('SELECT * FROM reviews ORDER BY id DESC')->fetchAll();
        $faqs = $pdo->query('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC')->fetchAll();

        self::render('content_manager', [
            'pageTitle' => 'Client Reviews & FAQs',
            'activeNav' => 'content',
            'reviews' => $reviews,
            'faqs' => $faqs,
        ]);
    }

    public static function saveReview(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $name = trim((string) ($_POST['name'] ?? ''));
        $city = trim((string) ($_POST['city'] ?? ''));
        $model = trim((string) ($_POST['model'] ?? ''));
        $quote = trim((string) ($_POST['quote'] ?? ''));

        if ($name !== '' && $quote !== '') {
            Database::connection()->prepare('INSERT INTO reviews (name, city, model, quote, is_active) VALUES (:n, :c, :m, :q, 1)')
                ->execute([':n' => $name, ':c' => $city, ':m' => $model, ':q' => $quote]);
            self::setFlash('success', "Added client review from {$name}.");
        }
        header('Location: /admin/content');
        exit;
    }

    public static function toggleReview(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('UPDATE reviews SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = :id')
                ->execute([':id' => $id]);
        }
        header('Location: /admin/content');
        exit;
    }

    public static function deleteReview(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('DELETE FROM reviews WHERE id = :id')->execute([':id' => $id]);
            self::setFlash('success', 'Review deleted.');
        }
        header('Location: /admin/content');
        exit;
    }

    public static function saveFaq(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $q = trim((string) ($_POST['question'] ?? ''));
        $a = trim((string) ($_POST['answer'] ?? ''));
        if ($q !== '' && $a !== '') {
            $pdo = Database::connection();
            $nextOrder = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM faqs')->fetchColumn();
            $pdo->prepare('INSERT INTO faqs (question, answer, is_active, sort_order) VALUES (:q, :a, 1, :o)')
                ->execute([':q' => $q, ':a' => $a, ':o' => $nextOrder]);
            self::setFlash('success', 'FAQ added.');
        }
        header('Location: /admin/content');
        exit;
    }

    public static function toggleFaq(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('UPDATE faqs SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = :id')
                ->execute([':id' => $id]);
        }
        header('Location: /admin/content');
        exit;
    }

    public static function deleteFaq(): void
    {
        Auth::requireAuth();
        self::checkCsrfOrRedirect('/admin/content');
        $id = (int) ($_POST['id'] ?? 0);
        if ($id > 0) {
            Database::connection()->prepare('DELETE FROM faqs WHERE id = :id')->execute([':id' => $id]);
            self::setFlash('success', 'FAQ deleted.');
        }
        header('Location: /admin/content');
        exit;
    }
}
