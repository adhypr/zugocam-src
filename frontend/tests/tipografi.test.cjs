const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { execFileSync } = require("node:child_process");
const postcss = require("postcss");
const tailwind = require("@tailwindcss/postcss");

// Memeriksa CSS hasil build di browser sungguhan, termasuk merge utility Tailwind.
test("skala font tidak mengubah root rem, breakpoint, warna, atau font admin", async () => {
  const root = path.resolve(__dirname, "..");
  const from = path.join(root, "src/app/globals.css");
  const result = await postcss([tailwind()]).process(
    fs.readFileSync(from, "utf8") +
      '\n@source inline("text-[11px] sm:text-[13px] text-sm text-2xl leading-6 leading-[1.12] text-[#171717]");',
    { from },
  );
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "zugocam-font-test-"),
  );
  try {
    const file = path.join(directory, "preview.html");
    fs.writeFileSync(
      file,
      `<!doctype html><html><head><style>${result.css}</style></head><body><p id="admin" class="text-sm">Admin</p><pre id="results">pending</pre><script>
    (async()=>{
      const cases=[];const css=${JSON.stringify(result.css)};
      for(const width of [320,768,1280])for(const scale of [90,100,120]){
        const f=document.createElement('iframe');f.style.width=width+'px';f.style.border='0';
        const loaded=new Promise(r=>f.onload=r);
        f.srcdoc='<html><head><style>'+css+'</style></head><body><div class="tipografi-toko" style="--zugocam-font-scale:'+scale/100+'"><h1 class="text-2xl">Judul</h1><p id="small" class="text-[11px] sm:text-[13px]">Caption</p><p id="paragraph" class="text-sm leading-6 text-[#171717]">Isi <b id="inherited">tebal</b></p><p id="relative" class="text-sm leading-[1.12]">Relatif</p><input class="text-sm"></div></body></html>';
        document.body.append(f);await loaded;
        const d=f.contentDocument;const style=id=>f.contentWindow.getComputedStyle(d.querySelector(id));
        cases.push({width,scale,root:parseFloat(style('html').fontSize),heading:parseFloat(style('h1').fontSize),caption:parseFloat(style('#small').fontSize),paragraph:parseFloat(style('#paragraph').fontSize),inherited:parseFloat(style('#inherited').fontSize),line:parseFloat(style('#paragraph').lineHeight),relativeLine:parseFloat(style('#relative').lineHeight),field:parseFloat(style('input').fontSize),color:style('#paragraph').color,admin:parseFloat(getComputedStyle(document.querySelector('#admin')).fontSize)});
        f.remove();
      }
      document.querySelector('#results').textContent=JSON.stringify({cases});
    })().catch(e=>document.querySelector('#results').textContent=JSON.stringify({error:String(e)}));
    </script></body></html>`,
    );
    const html = execFileSync(
      process.env.CHROME_BIN || "google-chrome",
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        `--user-data-dir=${path.join(directory, "chrome")}`,
        "--virtual-time-budget=3000",
        "--dump-dom",
        pathToFileURL(file).href,
      ],
      {
        encoding: "utf8",
        timeout: 30000,
        maxBuffer: 4 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    const serialized = html.match(/<pre id="results">([^<]+)<\/pre>/)?.[1];
    assert.ok(
      serialized && serialized !== "pending",
      "Browser belum menyelesaikan pengujian.",
    );
    const output = JSON.parse(serialized);
    assert.equal(output.error, undefined, output.error);
    assert.equal(output.cases.length, 9);
    const near = (actual, expected, context) =>
      assert.ok(
        Math.abs(actual - expected) < 0.05,
        `${context}: ${actual} != ${expected}`,
      );
    for (const row of output.cases) {
      const factor = row.scale / 100;
      assert.equal(row.root, 16);
      assert.equal(row.admin, 14);
      near(row.heading, 24 * factor, "Judul");
      near(
        row.caption,
        (row.width >= 640 ? 13 : 11) * factor,
        "Caption responsif",
      );
      near(row.paragraph, 14 * factor, "Paragraf");
      near(row.inherited, row.paragraph, "Pewarisan tanpa skala ganda");
      near(row.line, 24 * factor, "Leading tetap");
      near(row.relativeLine, 14 * factor * 1.12, "Leading unitless");
      near(
        row.field,
        row.width < 640 ? Math.max(16, 14 * factor) : 14 * factor,
        "Field input",
      );
      assert.equal(row.color, "rgb(23, 23, 23)");
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
