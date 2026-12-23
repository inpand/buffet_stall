let logo;

// Keep the artwork proportional on rectangular signs and inside round badges.
export function applyBrandLogo(texture, x, y, width, height) {
  if (!logo) {
    logo = new Image();
    logo.src = "/images/vijay-ads.png";
  }

  function draw() {
    texture.removeEventListener("dispose", cancel);
    const ctx = texture.image.getContext("2d");
    const scale = Math.min(width / logo.naturalWidth, height / logo.naturalHeight);
    const w = logo.naturalWidth * scale;
    const h = logo.naturalHeight * scale;
    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.drawImage(logo, x - w / 2, y - h / 2, w, h);
    ctx.restore();
    texture.needsUpdate = true;
  }

  function cancel() {
    logo.removeEventListener("load", draw);
  }

  if (logo.complete && logo.naturalWidth) draw();
  else {
    logo.addEventListener("load", draw, { once: true });
    texture.addEventListener("dispose", cancel);
  }
}
