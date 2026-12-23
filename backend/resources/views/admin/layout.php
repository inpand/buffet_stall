<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/png" href="/images/vijay-ads.png" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= htmlspecialchars($pageTitle ?? 'Admin', ENT_QUOTES) ?> · Vijay Buffet Stall Admin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --studio-bg: #F4F5F7;
      --crimson: #8B1A2B;
      --crimson-bright: #C8102E;
      --gold: #D4AF37;
      --gold-bright: #F5B800;
      --ink: #141416;
    }
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      background-color: #F4F5F7;
      color: #141416;
    }
    .font-editorial {
      font-family: 'Cormorant Garamond', Georgia, serif;
    }
  </style>
</head>
<body class="min-h-screen bg-[#F4F5F7] text-[#141416]">
  <div class="flex min-h-screen flex-col lg:flex-row">
    <!-- Royal Crimson Sidebar -->
    <aside class="w-full lg:w-64 shrink-0 bg-gradient-to-b from-[#6d1221] via-[#8B1A2B] to-[#4e0b16] text-white shadow-2xl flex flex-col justify-between">
      <div>
        <!-- Brand Header -->
        <div class="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div class="h-14 w-16 rounded-xl bg-white p-1 shadow-md ring-2 ring-[#F5B800] overflow-hidden shrink-0">
            <img src="/images/vijay-ads.png" alt="Vijay Logo" class="h-full w-full object-contain" />
          </div>
          <div>
            <div class="font-editorial text-2xl font-bold tracking-wider leading-none text-white">VIJAY</div>
            <div class="text-[9px] font-bold uppercase tracking-[0.22em] text-[#F5B800] mt-1">Admin Studio</div>
          </div>
        </div>

        <!-- Navigation (Ordered to match Live Website Flow) -->
        <nav class="px-4 py-5 space-y-1.5 text-sm font-semibold">
          <?php
          $navItems = [
              ['id' => 'dashboard', 'href' => '/admin', 'label' => 'Dashboard', 'icon' => '◆'],
              ['id' => 'site', 'href' => '/admin/site', 'label' => '01 · Home Hero & Finishes', 'icon' => '★'],
              ['id' => 'stalls', 'href' => '/admin/stalls', 'label' => '02 · Stall Catalog', 'icon' => '✦'],
              ['id' => 'content', 'href' => '/admin/content', 'label' => '03 · Reviews & FAQs', 'icon' => '❝'],
              ['id' => 'quotes', 'href' => '/admin/quotes', 'label' => '04 · 3D Studio Quotes', 'icon' => '◈'],
              ['id' => 'enquiries', 'href' => '/admin/enquiries', 'label' => '05 · Factory Enquiries', 'icon' => '✉'],
              ['id' => 'settings', 'href' => '/admin/settings', 'label' => '06 · Brand & Settings', 'icon' => '⚙'],
          ];
          foreach ($navItems as $item):
              $isActive = ($activeNav ?? '') === $item['id'];
          ?>
            <a
              href="<?= $item['href'] ?>"
              class="flex items-center gap-3 rounded-2xl px-4 py-3 transition <?= $isActive
                  ? 'bg-[#F5B800] text-[#141416] font-bold shadow-md'
                  : 'text-white/85 hover:bg-white/10 hover:text-white' ?>"
            >
              <span class="text-xs"><?= $item['icon'] ?></span>
              <span><?= htmlspecialchars($item['label'], ENT_QUOTES) ?></span>
            </a>
          <?php endforeach; ?>
        </nav>
      </div>

      <!-- Bottom User & Logout -->
      <div class="p-4 border-t border-white/10 space-y-3">
        <div class="rounded-2xl bg-black/25 px-4 py-3">
          <div class="text-[10px] font-bold uppercase tracking-wider text-[#F5B800]">Signed In</div>
          <div class="text-xs font-semibold text-white truncate"><?= htmlspecialchars($currentUser['full_name'] ?? 'Admin', ENT_QUOTES) ?></div>
        </div>
        <div class="flex items-center gap-2">
          <a href="/" target="_blank" rel="noreferrer"
             class="flex-1 text-center rounded-xl border border-[#D4AF37]/40 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#F5B800] hover:bg-white/10 transition">
            Live Site ↗
          </a>
          <a href="/admin/logout"
             class="flex-1 text-center rounded-xl bg-black/40 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white/90 hover:bg-[#C8102E] transition">
            Logout
          </a>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Top Header -->
      <header class="bg-white/90 backdrop-blur border-b border-black/5 px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C8102E]">
            <?= htmlspecialchars($settings['brand_name'] ?? 'Vijay Buffet Stall Manufacturing', ENT_QUOTES) ?>
          </p>
          <h1 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">
            <?= htmlspecialchars($pageTitle ?? 'Dashboard', ENT_QUOTES) ?>
          </h1>
        </div>
        <div class="flex items-center gap-3">
          <a href="/admin/stalls#add-stall"
             class="rounded-full bg-[#8B1A2B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#C8102E] transition">
            + Add Stall Model
          </a>
        </div>
      </header>

      <!-- Flash Alert -->
      <?php if (!empty($flash)): ?>
        <div class="px-6 sm:px-8 pt-5">
          <div class="rounded-2xl px-5 py-3.5 text-xs font-bold shadow-sm border <?= $flash['type'] === 'error'
              ? 'bg-[#C8102E]/10 border-[#C8102E]/30 text-[#8B1A2B]'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800' ?>">
            <?= htmlspecialchars($flash['message'], ENT_QUOTES) ?>
          </div>
        </div>
      <?php endif; ?>

      <main class="flex-1 p-6 sm:p-8 space-y-6">
        <?= $content ?>
      </main>
    </div>
  </div>
</body>
</html>
