<div class="rounded-3xl bg-white p-6 sm:p-8 shadow-sm ring-1 ring-black/5 max-w-3xl">
  <h2 class="font-editorial text-2xl sm:text-3xl font-bold text-[#141416]">
    Brand Details &amp; Admin Password
  </h2>
  <p class="mt-1 text-xs text-[#71717A]">
    Update factory contact details and admin login credentials.
  </p>

  <form method="POST" action="/admin/settings" class="mt-6 space-y-4">
    <input type="hidden" name="_csrf" value="<?= htmlspecialchars($csrfToken, ENT_QUOTES) ?>" />

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="text-xs font-bold text-[#52525B]">Brand Name</label>
        <input type="text" name="brand_name" value="<?= htmlspecialchars($settings['brand_name'] ?? '', ENT_QUOTES) ?>"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
      <div>
        <label class="text-xs font-bold text-[#52525B]">Tagline</label>
        <input type="text" name="tagline" value="<?= htmlspecialchars($settings['tagline'] ?? '', ENT_QUOTES) ?>"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
      <div>
        <label class="text-xs font-bold text-[#52525B]">Display Phone</label>
        <input type="text" name="phone" value="<?= htmlspecialchars($settings['phone'] ?? '', ENT_QUOTES) ?>"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
      <div>
        <label class="text-xs font-bold text-[#52525B]">WhatsApp Number (with 91)</label>
        <input type="text" name="whatsapp_number" value="<?= htmlspecialchars($settings['whatsapp_number'] ?? '', ENT_QUOTES) ?>"
               class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
      </div>
    </div>

    <div>
      <label class="text-xs font-bold text-[#52525B]">Workshop Address</label>
      <textarea name="address" rows="2"
                class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]"><?= htmlspecialchars($settings['address'] ?? '', ENT_QUOTES) ?></textarea>
    </div>

    <div class="pt-4 border-t border-black/10">
      <label class="text-xs font-bold text-[#8B1A2B]">Change Admin Password (leave blank to keep current)</label>
      <input type="password" name="new_password" placeholder="Minimum 6 characters"
             class="mt-1.5 w-full rounded-2xl bg-[#F4F5F7] px-4 py-2.5 text-xs font-medium ring-1 ring-black/10 focus:outline-none focus:ring-2 focus:ring-[#8B1A2B]" />
    </div>

    <div class="pt-2">
      <button type="submit"
              class="rounded-full bg-[#8B1A2B] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#C8102E] transition cursor-pointer">
        Save Settings
      </button>
    </div>
  </form>
</div>
