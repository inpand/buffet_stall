import { memo } from "react";

const layers = [
  ["Foam wrapping", "Soft padding separates the polished steel from the crate to help prevent scratches."],
  ["Corner guards", "Reinforced corners cushion the edges of the decorative panels during handling."],
  ["Timber bracing", "Wooden supports hold the wrapped counter in place as the truck turns."],
];

const unit = n => Math.max(0, Math.min(1, n));
const reveal = n => unit(n) ** 2 * (3 - 2 * unit(n));

// A single cutaway builds up in the same order as the protection around the counter.
function PackingDiagram({ progress }) {
  const foam = reveal(progress / .17);
  const guards = reveal((progress - .27) / .13);
  const brace = reveal((progress - .61) / .13);
  return (
    <svg viewBox="0 0 252 144" aria-hidden="true" className="packing-diagram">
      <defs>
        <linearGradient id="counter-metal" x2="1" y2=".18">
          <stop stopColor="#838d94"/><stop offset=".25" stopColor="#eef0ed"/>
          <stop offset=".55" stopColor="#adb5b7"/><stop offset=".8" stopColor="#faf9f2"/>
          <stop offset="1" stopColor="#a1a9ac"/>
        </linearGradient>
        <pattern id="packing-mesh" width="17" height="17" patternUnits="userSpaceOnUse">
          <path d="M0 8.5 8.5 0 17 8.5 8.5 17Z" stroke="#b38c50" fill="#52402f" strokeWidth="1.6"/>
        </pattern>
        <pattern id="packing-grain" width="20" height="5" patternUnits="userSpaceOnUse">
          <rect width="20" height="5" fill="#dcb176"/><path d="M0 1Q10 3 20 0M4 4H17" stroke="#b88048" strokeWidth=".55"/>
        </pattern>
      </defs>
      <path d="M9 113 178 139 247 100 78 80Z" fill="#664329" opacity=".1"/>
      <g stroke="#666259" strokeLinejoin="round" strokeWidth=".8">
        <path d="M30 42 174 61V125L30 105Z" fill="url(#counter-metal)"/>
        <path d="M174 61 222 34V97L174 125Z" fill="#858f95"/>
        <path d="M27 35 77 10 225 28 175 55Z" fill="#eff0ec"/>
        <path d="M27 35 175 55 225 28V36L175 63 27 43Z" fill="url(#counter-metal)"/>
        <path d="M41 54 164 71V113L41 96Z" fill="url(#packing-mesh)"/>
      </g>
      <g opacity={foam} transform={"translate(0 "+(-10*(1-foam))+")"} stroke="#acb5af" strokeWidth=".9">
        <path d="M24 33 77 6 228 25 176 54Z" fill="#fff"/>
        <path d="M24 33 176 54V129L24 108Z" fill="#f5f7f4" fillOpacity=".84"/>
        <path d="M176 54 228 25V100L176 129Z" fill="#d6dcd9"/>
        {[0,1,2,3].map(i=><path key={i} d="M24 47 176 68 228 39" transform={"translate(0 "+i*15+")"} fill="none" opacity=".56"/>)}
      </g>
      <g fill="#93213b" opacity={guards}>
        <path d="M24 32 42 35 42 42 31 40V53L23 52Z M23 90 31 91V102L43 104V112L23 109Z" transform={"translate("+(-10*(1-guards))+" 0)"}/>
        <path d="M155 50 176 53 193 44V52L181 59V73L171 74V60L155 58Z M171 109 181 109V119L193 113V121L176 130 155 127V119L171 121Z"/>
        <path d="M211 33 229 23V43L222 47V35L211 41Z M222 85 229 81V101L211 111V103L222 97Z" transform={"translate("+(10*(1-guards))+" 0)"}/>
      </g>
      <g opacity={brace} transform={"translate(0 "+(10*(1-brace))+")"} stroke="#976235" strokeWidth=".8" fill="url(#packing-grain)">
        <path d="M22 34 76 5 230 24 177 55Z M50 30 176 47 204 29 78 13Z" fillRule="evenodd"/>
        <path d="M21 34 31 35V110L21 109Z M170 54 180 55V131L170 130Z M220 29 230 24V101L220 107Z"/>
        <path d="M28 101 88 47 102 49 41 103Z M99 49 111 51 173 121 160 119Z"/>
        <path d="M21 33 179 55V64L21 42Z M21 101 179 123V132L21 110Z M179 55 230 24V33L179 64Z M179 123 230 92V101L179 132Z"/>
        <path d="M179 63 188 58 228 94 220 99Z"/>
        {[[26,38],[26,106],[174,59],[174,127],[225,31],[225,99]].map(([x,y])=><circle key={x+"-"+y} cx={x} cy={y} r="1.4" fill="#684229"/>)}
      </g>
    </svg>
  );
}

export default memo(function PackingDetails({ progress }) {
  const current = Math.min(layers.length - 1, Math.floor(progress * layers.length));
  return (
    <aside className="packing-details" aria-label="Protective packaging">
      <PackingDiagram progress={progress}/>
      <div className="packing-text">
        <div className="packing-meter" aria-hidden="true">
          {layers.map(([name], i) => <span key={name}><i style={{transform:"scaleX("+unit(progress*3-i)+")"}}/></span>)}
        </div>
        {layers.map(([title, copy], i) => {
          return (
            <div key={title} className="packing-step" aria-hidden={i !== current}>
              <span className="delivery-label">Protection &nbsp; 0{i+1} / 03</span>
              <h2 className="font-editorial">{title}</h2>
              <p>{copy}</p>
            </div>
          );
        })}
      </div>
    </aside>
  );
});
