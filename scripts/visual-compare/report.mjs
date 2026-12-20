// Task 277: the HTML report of a comparison run (side-by-side crops, differences by category).
const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const CATEGORY_NAMES = ["colour", "size", "spacing", "border", "radius", "shadow", "type"];
// Korean beside each English label, for the user's reading (the tool's own words stay English).
const KO = {
  colour: "색", size: "크기", spacing: "간격·위치", border: "테두리", radius: "둥근 모서리", shadow: "그림자",
  type: "글꼴", data: "데이터", copy: "문구", unpaired: "짝 없음",
};
// A stable anchor for one element of one scene: #<scene>/<name>/<key>.
const anchor = (label, name, key) => encodeURIComponent(`${label}/${name}/${key || "-"}`);

function swatch(value) {
  return /^rgba\(/.test(value) ? `<i class="sw" style="background:${esc(value)}"></i>` : "";
}

function cropPair(crops, name, key, dir) {
  const c = crops[`${name}\u0000${key}`] ?? {};
  const img = (side) => (c[side] ? `<img src="${esc(`${dir}/${c[side]}`)}" alt="${side}">` : `<span class="none">—</span>`);
  return `<div class="pair"><figure><figcaption>board</figcaption>${img("board")}</figure><figure><figcaption>main</figcaption>${img("main")}</figure></div>`;
}

function sceneSection(result) {
  const { report, crops, label } = result;
  const dir = encodeURIComponent(label);
  const byElement = new Map();
  for (const d of report.appearance) {
    const id = `${d.name}\u0000${d.key}`;
    if (!byElement.has(id)) byElement.set(id, { name: d.name, key: d.key, rows: [] });
    byElement.get(id).rows.push(d);
  }
  const counts = [...CATEGORY_NAMES, "data", "copy", "unpaired"]
    .map((k) => `<span class="c${report.counts[k] ? " on" : ""}">${k} <small>${KO[k]}</small> <b>${report.counts[k]}</b></span>`)
    .join("");
  const appearance = [...byElement.values()]
    .map(
      (el) => `<div class="el" id="${anchor(label, el.name, el.key)}"><h4>${esc(el.name)} <small>${esc(el.key)}</small> <a class="ln" href="#${anchor(label, el.name, el.key)}">#</a></h4>${cropPair(crops, el.name, el.key, dir)}
<table><tr><th>category 범주</th><th>property 속성</th><th>board 보드</th><th>main</th></tr>${el.rows
        .map((r) => `<tr><td>${r.category} <small>${KO[r.category]}</small></td><td>${esc(r.property)}</td><td>${swatch(r.board)}${esc(r.board)}</td><td>${swatch(r.main)}${esc(r.main)}</td></tr>`)
        .join("")}</table></div>`,
    )
    .join("");
  const data = report.data.length
    ? `<table><tr><th>element 요소</th><th>key 이름</th><th>why 이유</th><th>board 보드</th><th>main</th></tr>${report.data
        .map((d) => `<tr><td>${esc(d.name)}</td><td>${esc(d.key)}</td><td>${d.reason}</td><td>${esc(d.board)}</td><td>${esc(d.main)}</td></tr>`)
        .join("")}</table>`
    : "<p>none</p>";
  const copy = report.copy.length
    ? `<table><tr><th>element</th><th>key</th><th>board</th><th>main</th></tr>${report.copy
        .map((d) => `<tr><td>${esc(d.name)}</td><td>${esc(d.key)}</td><td>${esc(d.board)}</td><td>${esc(d.main)}</td></tr>`)
        .join("")}</table>`
    : "<p>none</p>";
  const unpaired = report.unpaired.length
    ? report.unpaired
        .map((u) => `<div class="el" id="${anchor(label, u.name, u.key)}"><h4>${esc(u.name)} <small>${esc(u.key)} · only on ${u.side} (${u.side === "board" ? "보드에만" : "main에만"})</small></h4>${cropPair(crops, u.name, u.key, dir)}</div>`)
        .join("")
    : "<p>none</p>";
  const fonts = (f) =>
    `${esc(f.fontsStatus)}: ${esc(f.fonts.join(", ") || "(system fonts only)")}${f.fontsFailed?.length ? ` <em class="warn">failed: ${esc(f.fontsFailed.join(", "))}</em>` : ""}`;
  const cut = ["board", "main"]
    .filter((side) => result.cropsCut?.[side])
    .map((side) => `<p><em class="warn">crop limit reached on ${side}</em>: ${result.cropsCut[side]} elements have no crop ("—" there means "not cropped", not "absent")</p>`)
    .join("");
  const empties = ["board", "main"]
    .filter((side) => result.empty?.[side]?.length)
    .map((side) => `<p><em class="warn">no element on ${side}</em> for ${esc(result.empty[side].join(", "))} — the map needs a look</p>`)
    .join("");
  return `<section id="${esc(label)}"><h2>${esc(label)}${result.boardAt1920 ? ' <em class="warn">board at 1920</em>' : ""}</h2>
<p class="meta">board <code>${esc(result.scene.board)}</code> at ${esc(result.boardViewport)} (stage scale ${result.boardScale}) · main <code>${esc(result.scene.main)}</code> at ${esc(result.width)} · pairs ${report.pairs}<br>
fonts — board ${fonts(result.fonts.board)} · main ${fonts(result.fonts.main)} · main colour theme ${esc(result.fonts.main.theme ?? "(none set)")} · main time zone ${esc(result.timezone ?? "-")} (seed moment = local midnight, as the board draws it)</p>${empties}${cut}
<div class="counts">${counts}</div>
<div class="pair full"><figure><figcaption>board</figcaption><img src="${dir}/board.png" alt="board"></figure><figure><figcaption>main</figcaption><img src="${dir}/main.png" alt="main"></figure></div>
<h3 id="${encodeURIComponent(label)}-appearance">Appearance 모양 차이 (${report.appearance.length} rows) <small>— 요소마다 보드·main을 잘라 나란히 놓고, 아래 표에 계산된 값이 다른 속성</small></h3>${appearance || "<p>none</p>"}
<h3 id="${encodeURIComponent(label)}-data">Data differences 데이터 차이 (${report.data.length}) <small>— 데이터가 달라 생긴 차이(칸·개수·날짜). 맞음·틀림으로 세지 않음</small></h3>${data}
<h3 id="${encodeURIComponent(label)}-copy">Copy differences 문구 차이 (${report.copy.length}) <small>— 화면 글이 다름(한국어 문구는 Task 280)</small></h3>${copy}
<h3 id="${encodeURIComponent(label)}-unpaired">Unpaired 짝 없음 (${report.unpaired.length}) <small>— 한쪽 화면에만 있는 부분</small></h3>${unpaired}</section>`;
}

export function renderReport({ map, results }) {
  const toc = results
    .map((r) => `<li><a href="#${esc(r.label)}">${esc(r.label)}</a>${r.boardAt1920 ? " (board at 1920)" : ""}</li>`)
    .join("");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>visual-compare · ${esc(map)}</title>
<style>
body{font:14px/1.5 -apple-system,system-ui,sans-serif;margin:24px;color:#222;background:#fafafa}
h2{margin-top:48px;border-top:2px solid #333;padding-top:12px}h4{margin:18px 0 6px}small{color:#777;font-weight:400}
.meta{color:#555}.warn{background:#fde68a;font-style:normal;padding:0 6px;border-radius:4px;font-size:13px}
.counts{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.c{padding:2px 8px;border:1px solid #ccc;border-radius:12px;color:#888}.c.on{color:#111;border-color:#111}
.pair{display:flex;gap:12px;align-items:flex-start}.pair figure{margin:0}.pair figcaption{font-size:12px;color:#777}
.pair img{max-width:420px;border:1px solid #ddd;background:#fff;image-rendering:auto}.full img{max-width:48vw}
table{border-collapse:collapse;margin:6px 0 12px}td,th{border:1px solid #ddd;padding:3px 8px;text-align:left;vertical-align:top}th{background:#eee}
.ln{color:#aaa;text-decoration:none;font-weight:400}.sw{display:inline-block;width:12px;height:12px;border:1px solid #999;margin-right:6px;vertical-align:-2px}.none{color:#aaa}
</style></head><body><h1>visual-compare · map ${esc(map)}</h1><p>보드 장면과 같은 main 화면을 같은 크기로 띄워, 짝지은 요소마다 계산된 스타일 값을 비교한 결과입니다. 장면을 고르세요.</p><ul>${toc}</ul>${results.map(sceneSection).join("")}</body></html>`;
}
