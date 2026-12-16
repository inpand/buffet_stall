<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Login · Vijay Buffet Stall Manufacturing</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
    .font-editorial { font-family: 'Cormorant Garamond', Georgia, serif; }
  </style>
</head>
<body class="min-h-screen flex items-center justify-center p-4 bg-[#141416]"
      style="background: radial-gradient(circle at 30% 20%, #4a0a16 0%, #141416 60%, #09090b 100%);">

  <div class="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.55)] ring-2 ring-[#D4AF37]/50 relative overflow-hidden">
    <div class="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#8B1A2B] via-[#F5B800] to-[#8B1A2B]"></div>

    <div class="text-center">
      <div class="mx-auto h-16 w-16 rounded-full bg-white p-1.5 shadow-lg ring-2 ring-[#F5B800] overflow-hidden">
        <img src="/images/vijay-logo.jpg" alt="Vijay Logo" class="h-full w-full object-contain" />
      </div>
      <p class="mt-4 text-[10px] font-bold uppercase tracking-[0.28em] text-[#C8102E]">
        Coimbatore Factory Studio
      </p>
      <h1 class="font-editorial mt-1 text-3xl sm:text-4xl font-bold text-[#141416]">
        Vijay <span class="text-[#8B1A2B]">Admin Panel</span>
      </h1>
      <p class="mt-1 text-xs text-[#71717A]">
        Sign in to manage stall models, enquiries &amp; 3D quotes.
      </p>
    </div>

    <?php if (!empty($flash)): ?>
      <div class="mt-5 rounded-2xl px-4 py-3 text-xs font-bold bg-[#C8102E]/10 text-[#8B1A2B] border border-[#C8102E]/25">
        <?= htmlspecialchars($flash['message'], ENT_QUOTES) ?>
      </div>
    <?php endif; ?>

    <form method="POST" action="/admin/login" class="mt-6 space-y-4">
      <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken ?? '', ENT_QUOTES) ?>" />
      <div>
        <label class="text-xs font-bold text-[#52525B]">Username</label>
        <input type="text" name="username" required value="admin"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-sm font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
      <div>
        <label class="text-xs font-bold text-[#52525B]">Password</label>
        <input type="password" name="password" required placeholder="Enter admin password"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-3 text-sm font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
      <button type="submit"
              class="w-full rounded-full bg-[#8B1A2B] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#C8102E] cursor-pointer">
        Sign In to Admin Studio →
      </button>
    </form>

    <div class="mt-6 rounded-2xl bg-[#F4F5F7] p-3.5 text-center text-[11px] text-[#52525B]">
      Default credentials: <strong class="text-[#8B1A2B]">admin</strong> / <strong class="text-[#8B1A2B]">Vijay@2026</strong>
    </div>
  </div>
</body>
</html>
