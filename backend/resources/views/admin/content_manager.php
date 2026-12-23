<div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
  <!-- Client Reviews Manager -->
  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 space-y-5">
    <div>
      <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8102E]">Home Page Testimonials</p>
      <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">Client Reviews</h2>
    </div>

    <form method="POST" action="/admin/content/review/save" class="space-y-3 pb-5 border-b border-black/10">
      <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" name="name" required placeholder="Catering / Client Name *"
               class="rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
        <input type="text" name="city" placeholder="City (e.g. Coimbatore)"
               class="rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
      </div>
      <input type="text" name="model" placeholder="Stall Model Purchased"
             class="w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
      <textarea name="quote" rows="2" required placeholder="Client feedback quote *"
                class="w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10"></textarea>
      <button type="submit" class="rounded-full bg-[#8B1A2B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C8102E] cursor-pointer">
        + Add Client Review
      </button>
    </form>

    <div class="space-y-3">
      <?php foreach ($reviews as $rev): ?>
        <div class="rounded-2xl bg-[#F4F5F7] p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="font-bold text-sm text-[#141416]"><?= htmlspecialchars($rev['name'], ENT_QUOTES) ?></div>
              <div class="text-[11px] text-[#8B1A2B] font-semibold"><?= htmlspecialchars($rev['city'], ENT_QUOTES) ?> · <?= htmlspecialchars($rev['model'], ENT_QUOTES) ?></div>
            </div>
            <div class="flex items-center gap-1.5">
              <form method="POST" action="/admin/content/review/toggle">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= (int) $rev['id'] ?>" />
                <button type="submit" class="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer <?= $rev['is_active'] ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700' ?>">
                  <?= $rev['is_active'] ? 'Active' : 'Hidden' ?>
                </button>
              </form>
              <form method="POST" action="/admin/content/review/delete" onsubmit="return confirm('Delete review?');">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= (int) $rev['id'] ?>" />
                <button type="submit" class="rounded-full border border-[#C8102E]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#C8102E] cursor-pointer">Del</button>
              </form>
            </div>
          </div>
          <p class="text-xs text-[#3F3F46] italic">“<?= htmlspecialchars($rev['quote'], ENT_QUOTES) ?>”</p>
        </div>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- FAQs Manager -->
  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 space-y-5">
    <div>
      <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8102E]">Our Craft Page</p>
      <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">Frequently Asked Questions</h2>
    </div>

    <form method="POST" action="/admin/content/faq/save" class="space-y-3 pb-5 border-b border-black/10">
      <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
      <input type="text" name="question" required placeholder="Question *"
             class="w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10" />
      <textarea name="answer" rows="2" required placeholder="Answer *"
                class="w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs ring-1 ring-black/10"></textarea>
      <button type="submit" class="rounded-full bg-[#141416] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#8B1A2B] cursor-pointer">
        + Add FAQ
      </button>
    </form>

    <div class="space-y-3">
      <?php foreach ($faqs as $faq): ?>
        <div class="rounded-2xl bg-[#F4F5F7] p-4 space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="font-bold text-xs text-[#141416]"><?= htmlspecialchars($faq['question'], ENT_QUOTES) ?></div>
            <div class="flex items-center gap-1.5 shrink-0">
              <form method="POST" action="/admin/content/faq/toggle">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= (int) $faq['id'] ?>" />
                <button type="submit" class="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase cursor-pointer <?= $faq['is_active'] ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-700' ?>">
                  <?= $faq['is_active'] ? 'Active' : 'Hidden' ?>
                </button>
              </form>
              <form method="POST" action="/admin/content/faq/delete" onsubmit="return confirm('Delete FAQ?');">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                <input type="hidden" name="id" value="<?= (int) $faq['id'] ?>" />
                <button type="submit" class="rounded-full border border-[#C8102E]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#C8102E] cursor-pointer">Del</button>
              </form>
            </div>
          </div>
          <p class="text-xs text-[#52525B]"><?= htmlspecialchars($faq['answer'], ENT_QUOTES) ?></p>
        </div>
      <?php endforeach; ?>
    </div>
  </div>
</div>
