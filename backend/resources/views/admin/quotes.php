<div class="rounded-3xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden">
  <?php if (empty($quotes)): ?>
    <div class="p-12 text-center text-sm text-[#71717A]">
      No 3D Customizer quotes saved yet. Configurations sent from the 3D Customizer page will appear here.
    </div>
  <?php else: ?>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-[#141416] text-white uppercase tracking-wider text-[10px]">
          <tr>
            <th class="px-5 py-3.5">Catering Brand</th>
            <th class="px-5 py-3.5">3D Configuration</th>
            <th class="px-5 py-3.5">Add-Ons</th>
            <th class="px-5 py-3.5">Estimate</th>
            <th class="px-5 py-3.5">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-black/5">
          <?php foreach ($quotes as $q): ?>
            <tr class="hover:bg-[#F4F5F7]/60">
              <td class="px-5 py-4">
                <div class="font-bold text-sm text-[#141416]"><?= htmlspecialchars($q['catering_name'] ?: 'Custom Build', ENT_QUOTES) ?></div>
                <div class="text-[11px] text-[#71717A]"><?= htmlspecialchars($q['created_at'], ENT_QUOTES) ?></div>
              </td>
              <td class="px-5 py-4">
                <div class="font-bold text-[#8B1A2B]"><?= htmlspecialchars($q['finish_name'], ENT_QUOTES) ?></div>
                <div class="text-[11px] text-[#52525B]">
                  <?= htmlspecialchars($q['length_label'], ENT_QUOTES) ?> · <?= htmlspecialchars($q['steel_grade'], ENT_QUOTES) ?> · <?= htmlspecialchars($q['led_mode'], ENT_QUOTES) ?> (<?= (int) $q['led_brightness'] ?>%)
                </div>
              </td>
              <td class="px-5 py-4 space-x-1">
                <?php if ($q['include_name_board']): ?>
                  <span class="inline-block rounded-full bg-[#F5B800]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#7A5908]">LED Board</span>
                <?php endif; ?>
                <?php if ($q['include_induction']): ?>
                  <span class="inline-block rounded-full bg-[#8B1A2B]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#8B1A2B]">Induction</span>
                <?php endif; ?>
              </td>
              <td class="px-5 py-4 font-editorial text-xl font-bold text-[#8B1A2B] whitespace-nowrap">
                <?= (int) $q['estimated_total'] > 0 ? '₹' . number_format((int) $q['estimated_total']) : 'Custom Spec' ?>
              </td>
              <td class="px-5 py-4">
                <form method="POST" action="/admin/quotes/status">
                  <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />
                  <input type="hidden" name="id" value="<?= (int) $q['id'] ?>" />
                  <select name="status" onchange="this.form.submit()"
                          class="rounded-full bg-[#F4F5F7] px-3 py-1.5 text-[11px] font-bold ring-1 ring-black/10">
                    <?php foreach (['New', 'Reviewed', 'Sent', 'Closed'] as $opt): ?>
                      <option value="<?= $opt ?>" <?= $q['status'] === $opt ? 'selected' : '' ?>><?= $opt ?></option>
                    <?php endforeach; ?>
                  </select>
                </form>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>
