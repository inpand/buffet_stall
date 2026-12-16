<!-- 3D Customizer Base Pricing (Quick Edit) -->
<div class="rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5">
  <div class="mb-4">
    <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8102E]">Live 3D Customizer</p>
    <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">Base Finish Pricing (₹)</h2>
    <p class="text-xs text-[#71717A]">Update base prices for each 3D Customizer finish — changes reflect immediately on the Customizer page.</p>
  </div>

  <form method="POST" action="/admin/site/finishes/save" class="space-y-4">
    <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <?php foreach ($finishes as $fin): ?>
        <div class="rounded-2xl bg-[#F4F5F7] p-4 ring-1 ring-black/5 space-y-2">
          <label class="block text-[11px] font-bold uppercase tracking-wider text-[#8B1A2B]">
            <?= htmlspecialchars($fin['tagline'], ENT_QUOTES) ?>
          </label>
          <input type="text" name="name[<?= htmlspecialchars($fin['id'], ENT_QUOTES) ?>]"
                 value="<?= htmlspecialchars($fin['name'], ENT_QUOTES) ?>"
                 class="w-full rounded-xl bg-white px-3 py-2 text-xs font-bold ring-1 ring-black/10" />
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-[#52525B]">₹</span>
            <input type="number" name="base_price[<?= htmlspecialchars($fin['id'], ENT_QUOTES) ?>]"
                   value="<?= (int) $fin['base_price'] ?>" min="10000" step="500"
                   class="w-full rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#8B1A2B] ring-1 ring-black/10" />
          </div>
        </div>
      <?php endforeach; ?>
    </div>
    <button type="submit" class="rounded-full bg-[#8B1A2B] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#C8102E] cursor-pointer">
      Save 3D Pricing
    </button>
  </form>
</div>

<!-- Add Hero Showcase Slide -->
<div class="rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5">
  <div class="mb-4">
    <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8102E]">Home Page Banner</p>
    <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">Hero Showcase Slides</h2>
  </div>

  <form method="POST" action="/admin/site/hero/save" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 pb-6 border-b border-black/10">
    <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
    <div>
      <label class="text-xs font-bold text-[#52525B]">Slide Title *</label>
      <input type="text" name="title" required placeholder="e.g. Royal Gold Jali Counter"
             class="mt-1 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
    </div>
    <div>
      <label class="text-xs font-bold text-[#52525B]">Subtitle</label>
      <input type="text" name="subtitle" placeholder="e.g. 304 SS & Laser Cut"
             class="mt-1 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
    </div>
    <div>
      <label class="text-xs font-bold text-[#52525B]">Badge</label>
      <input type="text" name="badge" value="Flagship 2026–27"
             class="mt-1 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
    </div>
    <div>
      <label class="text-xs font-bold text-[#52525B]">Image URL or Upload</label>
      <input type="text" name="image_url" value="/images/stalls/premium_hall.jpg"
             class="mt-1 w-full rounded-2xl bg-[#F4F5F7] px-3 py-2 text-xs ring-1 ring-black/10" />
      <input type="file" name="image_file" accept=".jpg,.jpeg,.png,.webp" class="mt-1 block w-full text-[11px]" />
    </div>
    <div class="md:col-span-2 lg:col-span-4">
      <button type="submit" class="rounded-full bg-[#141416] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#8B1A2B] cursor-pointer">
        + Add Hero Slide
      </button>
    </div>
  </form>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <?php foreach ($heroSlides as $slide): ?>
      <div class="rounded-2xl border border-black/10 overflow-hidden bg-[#F4F5F7] flex flex-col justify-between">
        <div>
          <img src="<?= htmlspecialchars($slide['image'], ENT_QUOTES) ?>" alt="" class="h-36 w-full object-cover" />
          <div class="p-4">
            <span class="rounded-full bg-[#8B1A2B]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#8B1A2B]">
              <?= htmlspecialchars($slide['badge'], ENT_QUOTES) ?>
            </span>
            <h3 class="font-editorial text-xl font-bold mt-1.5 text-[#141416]"><?= htmlspecialchars($slide['title'], ENT_QUOTES) ?></h3>
            <p class="text-xs text-[#52525B] mt-0.5"><?= htmlspecialchars($slide['subtitle'], ENT_QUOTES) ?></p>
          </div>
        </div>
        <div class="px-4 pb-4 flex items-center justify-between gap-2">
          <form method="POST" action="/admin/site/hero/toggle">
            <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
            <input type="hidden" name="id" value="<?= (int) $slide['id'] ?>" />
            <button type="submit" class="rounded-full px-3 py-1 text-[10px] font-bold uppercase cursor-pointer <?= $slide['is_active'] ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700' ?>">
              <?= $slide['is_active'] ? 'Active' : 'Hidden' ?>
            </button>
          </form>
          <form method="POST" action="/admin/site/hero/delete" onsubmit="return confirm('Delete this hero slide?');">
            <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
            <input type="hidden" name="id" value="<?= (int) $slide['id'] ?>" />
            <button type="submit" class="rounded-full border border-[#C8102E]/30 px-3 py-1 text-[10px] font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white cursor-pointer">
              Delete
            </button>
          </form>
        </div>
      </div>
    <?php endforeach; ?>
  </div>
</div>
