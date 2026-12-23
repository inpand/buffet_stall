<?php
$categories = [
    '2026_2027' => '2026–27 New Models',
    'premium' => 'Premium Arch Stalls',
    'name_board' => 'LED Name Boards',
    'workshop' => 'Workshop & Craft',
];
?>

<!-- Add / Edit Stall Form -->
<div id="add-stall" class="rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5">
  <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
    <div>
      <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8102E]">
        <?= $editStall ? 'Editing Existing Model' : 'Create New Model' ?>
      </p>
      <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">
        <?= $editStall ? htmlspecialchars($editStall['title'], ENT_QUOTES) : 'Add Stall to Catalog Book' ?>
      </h2>
    </div>
    <?php if ($editStall): ?>
      <a href="/admin/stalls" class="rounded-full border border-black/15 px-4 py-2 text-xs font-bold text-[#141416] hover:bg-[#F4F5F7]">
        Cancel Edit
      </a>
    <?php endif; ?>
  </div>

  <form method="POST" action="/admin/stalls/save" enctype="multipart/form-data" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
    <input type="hidden" name="existing_id" value="<?= htmlspecialchars($editStall['id'] ?? '', ENT_QUOTES) ?>" />

    <div>
      <label class="text-xs font-bold text-[#52525B]">Stall Model Title *</label>
      <input type="text" name="title" required value="<?= htmlspecialchars($editStall['title'] ?? '', ENT_QUOTES) ?>"
             placeholder="e.g. Royal Lotus Gold Arch"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Category</label>
      <select name="category"
              class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]">
        <?php foreach ($categories as $k => $label): ?>
          <option value="<?= $k ?>" <?= ($editStall['category'] ?? '2026_2027') === $k ? 'selected' : '' ?>>
            <?= htmlspecialchars($label, ENT_QUOTES) ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Price (Display) *</label>
      <input type="text" name="price" required value="<?= htmlspecialchars($editStall['price'] ?? '', ENT_QUOTES) ?>"
             placeholder="e.g. ₹1,45,000"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Badge / Tag</label>
      <input type="text" name="tag" value="<?= htmlspecialchars($editStall['tag'] ?? '2026–27 Model', ENT_QUOTES) ?>"
             placeholder="e.g. Signature Arch"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Steel &amp; Grade</label>
      <input type="text" name="grade" value="<?= htmlspecialchars($editStall['grade'] ?? 'SS 304 (16G Top / 18G Frame)', ENT_QUOTES) ?>"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Capacity &amp; Load</label>
      <input type="text" name="capacity" value="<?= htmlspecialchars($editStall['capacity'] ?? '6–8 Chafing Dishes • 200 kg Load', ENT_QUOTES) ?>"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div class="md:col-span-2">
      <label class="text-xs font-bold text-[#52525B]">Specifications</label>
      <input type="text" name="specs" value="<?= htmlspecialchars($editStall['specs'] ?? '', ENT_QUOTES) ?>"
             placeholder="e.g. 16 ft Modular • Warm LED Canopy • Laser-Cut Gold Jali"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Image URL or Upload</label>
      <input type="text" name="image_url" value="<?= htmlspecialchars($editStall['image'] ?? '/images/stalls/premium_hall.jpg', ENT_QUOTES) ?>"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      <input type="file" name="image_file" accept=".jpg,.jpeg,.png,.webp"
             class="mt-1.5 block w-full text-[11px] text-[#52525B]" />
    </div>

    <div class="md:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-2">
      <label class="inline-flex items-center gap-2 text-xs font-bold text-[#141416] cursor-pointer">
        <input type="checkbox" name="is_active" value="1" <?= ($editStall['is_active'] ?? 1) ? 'checked' : '' ?>
               class="h-4 w-4 accent-[#8B1A2B]" />
        <span>Visible in Live Stall Catalog Book</span>
      </label>

      <button type="submit"
              class="rounded-full bg-[#8B1A2B] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#C8102E] transition cursor-pointer">
        <?= $editStall ? 'Update Stall Model' : 'Save New Stall' ?>
      </button>
    </div>
  </form>
</div>

<!-- Filter & Search Bar -->
<form method="GET" action="/admin/stalls" class="flex flex-wrap items-center justify-between gap-3">
  <div class="flex flex-wrap items-center gap-2">
    <a href="/admin/stalls"
       class="rounded-full px-4 py-2 text-xs font-bold <?= ($filterCat ?? 'all') === 'all' ? 'bg-[#8B1A2B] text-white' : 'bg-white text-[#141416] ring-1 ring-black/10' ?>">
      All
    </a>
    <?php foreach ($categories as $k => $label): ?>
      <a href="/admin/stalls?category=<?= urlencode($k) ?>&q=<?= urlencode($searchQ ?? '') ?>"
         class="rounded-full px-4 py-2 text-xs font-bold <?= ($filterCat ?? '') === $k ? 'bg-[#8B1A2B] text-white' : 'bg-white text-[#141416] ring-1 ring-black/10' ?>">
        <?= htmlspecialchars($label, ENT_QUOTES) ?>
      </a>
    <?php endforeach; ?>
  </div>

  <div class="flex items-center gap-2">
    <input type="hidden" name="category" value="<?= htmlspecialchars($filterCat ?? 'all', ENT_QUOTES) ?>" />
    <input type="text" name="q" value="<?= htmlspecialchars($searchQ ?? '', ENT_QUOTES) ?>"
           placeholder="Search stall title or grade..."
           class="rounded-full bg-white px-4 py-2 text-xs ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    <button type="submit" class="rounded-full bg-[#141416] px-4 py-2 text-xs font-bold text-white cursor-pointer">
      Filter
    </button>
  </div>
</form>

<!-- Stalls Table -->
<div class="rounded-3xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left text-xs">
      <thead class="bg-[#141416] text-white uppercase tracking-wider text-[10px]">
        <tr>
          <th class="px-5 py-3.5">Model</th>
          <th class="px-5 py-3.5">Category &amp; Tag</th>
          <th class="px-5 py-3.5">Specs &amp; Grade</th>
          <th class="px-5 py-3.5">Price</th>
          <th class="px-5 py-3.5">Status</th>
          <th class="px-5 py-3.5 text-right">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-black/5">
        <?php foreach ($stalls as $stall): ?>
          <tr class="hover:bg-[#F4F5F7]/60 transition">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <img src="<?= htmlspecialchars($stall['image'], ENT_QUOTES) ?>" alt=""
                     class="h-12 w-16 rounded-xl object-cover ring-1 ring-black/10 bg-[#141416] shrink-0" />
                <div>
                  <div class="font-bold text-sm text-[#141416]"><?= htmlspecialchars($stall['title'], ENT_QUOTES) ?></div>
                  <div class="text-[11px] text-[#71717A]"><?= htmlspecialchars($stall['capacity'], ENT_QUOTES) ?></div>
                </div>
              </div>
            </td>
            <td class="px-5 py-3.5">
              <span class="inline-block rounded-full bg-[#8B1A2B]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#8B1A2B]">
                <?= htmlspecialchars($categories[$stall['category']] ?? $stall['category'], ENT_QUOTES) ?>
              </span>
              <div class="mt-1 text-[11px] text-[#52525B]"><?= htmlspecialchars($stall['tag'], ENT_QUOTES) ?></div>
            </td>
            <td class="px-5 py-3.5 max-w-xs">
              <div class="font-medium text-[#141416] truncate"><?= htmlspecialchars($stall['specs'], ENT_QUOTES) ?></div>
              <div class="text-[11px] text-[#71717A]"><?= htmlspecialchars($stall['grade'], ENT_QUOTES) ?></div>
            </td>
            <td class="px-5 py-3.5 font-editorial text-lg font-bold text-[#8B1A2B] whitespace-nowrap">
              <?= htmlspecialchars($stall['price'], ENT_QUOTES) ?>
            </td>
            <td class="px-5 py-3.5">
              <form method="POST" action="/admin/stalls/toggle">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= htmlspecialchars($stall['id'], ENT_QUOTES) ?>" />
                <button type="submit"
                        class="rounded-full px-3 py-1 text-[10px] font-bold uppercase cursor-pointer <?= $stall['is_active']
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-zinc-200 text-zinc-700' ?>">
                  <?= $stall['is_active'] ? 'Active' : 'Hidden' ?>
                </button>
              </form>
            </td>
            <td class="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
              <a href="/admin/stalls?edit=<?= urlencode($stall['id']) ?>#add-stall"
                 class="inline-block rounded-full border border-[#8B1A2B]/30 px-3 py-1 text-[11px] font-bold text-[#8B1A2B] hover:bg-[#8B1A2B] hover:text-white transition">
                Edit
              </a>
              <form method="POST" action="/admin/stalls/delete" class="inline"
                    onsubmit="return confirm('Delete this stall model?');">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= htmlspecialchars($stall['id'], ENT_QUOTES) ?>" />
                <button type="submit"
                        class="rounded-full border border-[#C8102E]/30 px-3 py-1 text-[11px] font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white transition cursor-pointer">
                  Delete
                </button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
