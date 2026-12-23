<div class="flex flex-wrap items-center justify-between gap-3">
  <div class="flex flex-wrap items-center gap-2">
    <?php foreach (['all', 'New', 'Contacted', 'Quoted', 'Closed'] as $st): ?>
      <a href="/admin/enquiries<?= $st === 'all' ? '' : '?status=' . urlencode($st) ?>"
         class="rounded-full px-4 py-2 text-xs font-bold <?= ($statusFilter ?? 'all') === $st ? 'bg-[#8B1A2B] text-white' : 'bg-white text-[#141416] ring-1 ring-black/10' ?>">
        <?= $st === 'all' ? 'All Enquiries' : htmlspecialchars($st, ENT_QUOTES) ?>
      </a>
    <?php endforeach; ?>
  </div>
</div>

<div class="rounded-3xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden">
  <?php if (empty($enquiries)): ?>
    <div class="p-12 text-center text-sm text-[#71717A]">
      No factory enquiries found. Submissions from the Contact page will automatically appear here.
    </div>
  <?php else: ?>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-[#141416] text-white uppercase tracking-wider text-[10px]">
          <tr>
            <th class="px-5 py-3.5">Customer / Catering</th>
            <th class="px-5 py-3.5">City</th>
            <th class="px-5 py-3.5">Requirement &amp; Notes</th>
            <th class="px-5 py-3.5">Status</th>
            <th class="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-black/5">
          <?php foreach ($enquiries as $enq): ?>
            <tr class="hover:bg-[#F4F5F7]/60">
              <td class="px-5 py-4">
                <div class="font-bold text-sm text-[#141416]"><?= htmlspecialchars($enq['customer_name'], ENT_QUOTES) ?></div>
                <div class="text-[11px] text-[#71717A]"><?= htmlspecialchars($enq['created_at'], ENT_QUOTES) ?></div>
              </td>
              <td class="px-5 py-4 font-medium"><?= htmlspecialchars($enq['city'] ?: 'Coimbatore', ENT_QUOTES) ?></td>
              <td class="px-5 py-4 max-w-md">
                <div class="font-bold text-[#8B1A2B]"><?= htmlspecialchars($enq['stall_type'], ENT_QUOTES) ?></div>
                <div class="text-[#52525B] mt-0.5"><?= htmlspecialchars($enq['notes'] ?: '—', ENT_QUOTES) ?></div>
              </td>
              <td class="px-5 py-4">
                <form method="POST" action="/admin/enquiries/status" class="flex items-center gap-2">
                  <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                  <input type="hidden" name="id" value="<?= (int) $enq['id'] ?>" />
                  <select name="status" onchange="this.form.submit()"
                          class="rounded-full bg-[#F4F5F7] px-3 py-1.5 text-[11px] font-bold ring-1 ring-black/10">
                    <?php foreach (['New', 'Contacted', 'Quoted', 'Closed'] as $opt): ?>
                      <option value="<?= $opt ?>" <?= $enq['status'] === $opt ? 'selected' : '' ?>><?= $opt ?></option>
                    <?php endforeach; ?>
                  </select>
                </form>
              </td>
              <td class="px-5 py-4 text-right whitespace-nowrap space-x-2">
                <?php
                $waNum = preg_replace('/\D+/', '', (string) ($settings['whatsapp_number'] ?? '918825835340'));
                $waText = "Hello {$enq['customer_name']}, regarding your Vijay Buffet Stall enquiry for {$enq['stall_type']}:";
                ?>
                <a href="https://wa.me/<?= urlencode($waNum) ?>?text=<?= urlencode($waText) ?>" target="_blank" rel="noreferrer"
                   class="inline-block rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700">
                  WhatsApp
                </a>
                <form method="POST" action="/admin/enquiries/delete" class="inline"
                      onsubmit="return confirm('Delete this enquiry?');">
                  <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                  <input type="hidden" name="id" value="<?= (int) $enq['id'] ?>" />
                  <button type="submit" class="rounded-full border border-[#C8102E]/30 px-3 py-1.5 text-[11px] font-bold text-[#C8102E] hover:bg-[#C8102E] hover:text-white cursor-pointer">
                    Delete
                  </button>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>
