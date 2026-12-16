<!-- KPI Summary Cards -->
<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 border-t-4 border-[#8B1A2B]">
    <div class="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">Active Stall Models</div>
    <div class="font-editorial mt-2 text-4xl font-bold text-[#141416]">
      <?= (int) $stats['active_stalls'] ?>
      <span class="text-base font-sans font-semibold text-[#71717A]">/ <?= (int) $stats['total_stalls'] ?></span>
    </div>
    <a href="/admin/stalls" class="mt-3 inline-block text-xs font-bold text-[#8B1A2B] hover:underline">Manage Catalog →</a>
  </div>

  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 border-t-4 border-[#F5B800]">
    <div class="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">New Factory Enquiries</div>
    <div class="font-editorial mt-2 text-4xl font-bold text-[#8B1A2B]">
      <?= (int) $stats['new_enquiries'] ?>
      <span class="text-base font-sans font-semibold text-[#71717A]">/ <?= (int) $stats['total_enquiries'] ?> total</span>
    </div>
    <a href="/admin/enquiries" class="mt-3 inline-block text-xs font-bold text-[#8B1A2B] hover:underline">View Enquiries →</a>
  </div>

  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 border-t-4 border-[#C8102E]">
    <div class="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">New 3D Customizer Quotes</div>
    <div class="font-editorial mt-2 text-4xl font-bold text-[#141416]">
      <?= (int) $stats['new_quotes'] ?>
      <span class="text-base font-sans font-semibold text-[#71717A]">/ <?= (int) $stats['total_quotes'] ?> total</span>
    </div>
    <a href="/admin/quotes" class="mt-3 inline-block text-xs font-bold text-[#8B1A2B] hover:underline">Inspect 3D Specs →</a>
  </div>

  <div class="rounded-3xl p-6 text-white shadow-md"
       style="background: linear-gradient(135deg, #6B0F2B 0%, #8B1A2B 55%, #C8102E 100%);">
    <div class="text-[11px] font-bold uppercase tracking-wider text-[#F5B800]">Factory Direct</div>
    <div class="font-editorial mt-2 text-2xl font-bold">Trust = Trust</div>
    <p class="mt-1 text-xs text-white/80">Coimbatore • 304 SS &amp; HSG CNC</p>
    <a href="/admin/settings" class="mt-3 inline-block text-xs font-bold text-[#F5B800] hover:underline">Brand Settings →</a>
  </div>
</div>

<!-- Recent Activity Split -->
<div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
  <!-- Recent Enquiries -->
  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
    <div class="flex items-center justify-between mb-4">
      <h2 class="font-editorial text-2xl font-bold text-[#141416]">Recent Factory Enquiries</h2>
      <a href="/admin/enquiries" class="text-xs font-bold text-[#8B1A2B] hover:underline">View All</a>
    </div>
    <?php if (empty($recentEnquiries)): ?>
      <p class="text-xs text-[#71717A] py-6 text-center">No enquiries received yet. Submissions from Contact Page will appear here.</p>
    <?php else: ?>
      <div class="divide-y divide-black/5">
        <?php foreach ($recentEnquiries as $enq): ?>
          <div class="py-3 flex items-center justify-between gap-3">
            <div>
              <div class="text-sm font-bold text-[#141416]"><?= htmlspecialchars($enq['customer_name'], ENT_QUOTES) ?></div>
              <div class="text-xs text-[#71717A]"><?= htmlspecialchars($enq['stall_type'], ENT_QUOTES) ?> · <?= htmlspecialchars($enq['city'] ?: 'Coimbatore', ENT_QUOTES) ?></div>
            </div>
            <span class="rounded-full px-3 py-1 text-[10px] font-bold uppercase <?= $enq['status'] === 'New' ? 'bg-[#F5B800]/20 text-[#7A5908]' : 'bg-[#8B1A2B]/10 text-[#8B1A2B]' ?>">
              <?= htmlspecialchars($enq['status'], ENT_QUOTES) ?>
            </span>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
  </div>

  <!-- Recent 3D Customizer Quotes -->
  <div class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
    <div class="flex items-center justify-between mb-4">
      <h2 class="font-editorial text-2xl font-bold text-[#141416]">Recent 3D Customizer Quotes</h2>
      <a href="/admin/quotes" class="text-xs font-bold text-[#8B1A2B] hover:underline">View All</a>
    </div>
    <?php if (empty($recentQuotes)): ?>
      <p class="text-xs text-[#71717A] py-6 text-center">No 3D customizer quotes saved yet.</p>
    <?php else: ?>
      <div class="divide-y divide-black/5">
        <?php foreach ($recentQuotes as $q): ?>
          <div class="py-3 flex items-center justify-between gap-3">
            <div>
              <div class="text-sm font-bold text-[#141416]"><?= htmlspecialchars($q['catering_name'] ?: 'Custom Build', ENT_QUOTES) ?></div>
              <div class="text-xs text-[#71717A]"><?= htmlspecialchars($q['finish_name'], ENT_QUOTES) ?> · <?= htmlspecialchars($q['length_label'], ENT_QUOTES) ?></div>
            </div>
            <div class="text-right">
              <div class="font-editorial text-lg font-bold text-[#8B1A2B]">₹<?= number_format((int) $q['estimated_total']) ?></div>
              <div class="text-[10px] font-bold uppercase text-[#71717A]"><?= htmlspecialchars($q['status'], ENT_QUOTES) ?></div>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
  </div>
</div>
