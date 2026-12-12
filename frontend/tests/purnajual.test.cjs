const { test, after, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const cache = path.join(root, "node_modules/.cache");
fs.mkdirSync(cache, { recursive: true });
const temporary = fs.mkdtempSync(path.join(cache, "zugocam-purnajual-test-"));
const build = path.join(temporary, "build");
const config = path.join(temporary, "tsconfig.json");
fs.writeFileSync(
  config,
  JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      jsx: "react-jsx",
      module: "Node16",
      moduleResolution: "Node16",
      strict: true,
      skipLibCheck: true,
      esModuleInterop: true,
      resolveJsonModule: true,
      types: ["node"],
      rootDir: path.join(root, "src"),
      outDir: build,
      paths: { "@/*": [path.join(root, "src/*")] },
    },
    files: [
      path.join(root, "src/features/purnajual/purnajual.api.ts"),
      path.join(root, "src/components/purnajual/produk-pembelian-garansi.tsx"),
    ],
  }),
);
const compilation = spawnSync(
  path.join(root, "node_modules/.bin/tsc"),
  ["-p", config],
  {
    cwd: root,
    encoding: "utf8",
  },
);
assert.equal(compilation.status, 0, compilation.stdout + compilation.stderr);
// Resolve alias aplikasi hanya pada hasil kompilasi sementara.
for (const entry of fs.readdirSync(build, { recursive: true })) {
  if (!entry.endsWith(".js")) continue;
  const file = path.join(build, entry);
  fs.writeFileSync(
    file,
    fs
      .readFileSync(file, "utf8")
      .replace(
        /require\("@\/([^"\n]+)"\)/g,
        (_, target) => `require(${JSON.stringify(path.join(build, target))})`,
      ),
  );
}

const oldFetch = globalThis.fetch;
const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
Object.defineProperty(globalThis, "window", { configurable: true, value: {} });
const api = require(path.join(build, "features/purnajual/purnajual.api.js"));
afterEach(() => {
  globalThis.fetch = oldFetch;
});
after(() => {
  if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow);
  else delete globalThis.window;
  fs.rmSync(temporary, { recursive: true, force: true });
});
test("unggah bukti menggunakan multipart dan cookie sesi pada pengajuan yang benar", async () => {
  let call;
  globalThis.fetch = async (url, options) => {
    call = { url, options };
    return Response.json({ success: true });
  };
  const file = new File(["photo"], "kamera.png", { type: "image/png" });
  await api.unggahFoto("garansi", "claim-1", file);
  assert.equal(call.url, "/api/v1/warranty-claims/claim-1/attachments");
  assert.equal(call.options.credentials, "include");
  assert.equal(call.options.body.get("file").name, "kamera.png");
  assert.equal(call.options.headers.has("Content-Type"), false);
  await api.unggahFoto("refund", "RET-1", file);
  assert.equal(call.url, "/api/v1/returns/RET-1/attachments");
});
test("unggahan berbahaya, kosong, dan terlalu besar ditolak sebelum request", () => {
  for (const file of [
    new File(["x"], "bad.svg", { type: "image/svg+xml" }),
    new File([], "empty.png", { type: "image/png" }),
    new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", {
      type: "image/png",
    }),
  ])
    assert.throws(() => api.validasiFoto([file]));
  assert.throws(() =>
    api.validasiFoto(
      Array.from(
        { length: 6 },
        () => new File(["x"], "x.png", { type: "image/png" }),
      ),
    ),
  );
});
test("tautan foto tidak menerima javascript atau path traversal", () => {
  assert.equal(api.tautanBukti({ publicUrl: "javascript:alert(1)" }), null);
  assert.equal(api.tautanBukti({ url: "/uploads/../secret" }), null);
  assert.equal(
    api.tautanBukti({ url: "/uploads/claims/photo.png" }),
    "/uploads/claims/photo.png",
  );
});
test("seluruh halaman barang yang memenuhi syarat tersedia untuk dipilih", async () => {
  let calls = 0;
  globalThis.fetch = async () =>
    Response.json({ data: [{ id: String(++calls) }], meta: { totalPages: 2 } });
  assert.deepEqual(
    (await api.pilihanBarang("garansi")).map((v) => v.id),
    ["1", "2"],
  );
});
test("daftar garansi dan refund dinormalisasi tanpa mencampur scope admin", async () => {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    return url.includes("warranty")
      ? Response.json({ data: [{ id: "claim" }], meta: { totalPages: 3 } })
      : Response.json({
          data: { requests: [{ id: "return" }], pagination: { totalPages: 2 } },
        });
  };
  assert.equal((await api.daftarLayanan("garansi", false, 2)).totalPages, 3);
  assert.equal((await api.daftarLayanan("refund", true, 1)).totalPages, 2);
  assert.equal(urls[1], "/api/v1/admin/returns?page=1&limit=10");
});
test("gagal unggah tidak dianggap berhasil", async () => {
  globalThis.fetch = async () =>
    Response.json({ message: "Gagal unggah" }, { status: 500 });
  await assert.rejects(
    api.unggahFoto(
      "garansi",
      "claim",
      new File(["x"], "x.png", { type: "image/png" }),
    ),
  );
});

test("pembuatan pengajuan meneruskan data ke endpoint pembeli", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ data: { id: "claim-1", returnNumber: "RET-1" } });
  };
  const body = { orderId: "order-1", description: "Keluhan barang" };
  for (const jenis of ["garansi", "refund"]) {
    await api.buatPengajuan(jenis, body);
  }
  assert.deepEqual(
    calls.map((call) => call.url),
    ["/api/v1/warranty-claims", "/api/v1/returns"],
  );
  for (const { options } of calls) {
    assert.equal(options.method, "POST");
    assert.equal(options.credentials, "include");
    assert.deepEqual(JSON.parse(options.body), body);
  }
});

test("aksi mempertahankan metode HTTP, scope, dan referensi pengajuan", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ success: true });
  };
  const shipping = { courier: "JNE", trackingNumber: "TRACK-1" };
  await api.jalankanAksiPurnajual("garansi", true, "claim/1", {
    suffix: "shipping",
    body: shipping,
  });
  await api.jalankanAksiPurnajual("garansi", false, "claim-1", {
    suffix: "cancel",
    post: true,
    body: {},
  });
  await api.jalankanAksiPurnajual("refund", false, "RET-1", {
    suffix: "cancel",
    body: {},
  });
  assert.deepEqual(
    calls.map(({ url, options }) => [url, options.method]),
    [
      ["/api/v1/admin/warranty-claims/claim%2F1/shipping", "PATCH"],
      ["/api/v1/warranty-claims/claim-1/cancel", "POST"],
      ["/api/v1/returns/RET-1/cancel", "PATCH"],
    ],
  );
  assert.deepEqual(JSON.parse(calls[0].options.body), shipping);
});

test("registrasi garansi memuat semua halaman dan menyimpan data unit ke admin", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return options.method === "GET"
      ? Response.json({
          data: [{ id: String(calls.length), label: "Kamera" }],
          meta: { totalPages: 2 },
        })
      : Response.json({ success: true });
  };
  assert.deepEqual(
    (await api.ambilBarangRegistrasi()).map((item) => item.id),
    ["1", "2"],
  );
  const unit = {
    orderItemId: "item-1",
    serialNumber: "SERIAL-1",
    startsAt: "2026-12-11",
    durationDays: 365,
  };
  await api.daftarkanUnitGaransi(unit);
  assert.deepEqual(
    calls.map(({ url }) => url),
    [
      "/api/v1/admin/warranty-units/eligible-items?page=1",
      "/api/v1/admin/warranty-units/eligible-items?page=2",
      "/api/v1/admin/warranty-units",
    ],
  );
  assert.equal(calls[2].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[2].options.body), unit);
});

test("endpoint unit yang belum di-deploy tidak dilaporkan sebagai klaim hilang", async () => {
  globalThis.fetch = async () =>
    Response.json(
      { message: "Klaim garansi tidak ditemukan." },
      { status: 404 },
    );
  await assert.rejects(
    api.pilihanBarang("garansi"),
    /Pilihan unit garansi belum tersedia/,
  );
});

test("produk pesanan tetap terlihat tanpa bergantung pada pilihan unit garansi", () => {
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { QueryClient, QueryClientProvider } = require("@tanstack/react-query");
  const { ProdukPembelianGaransi } = require(
    path.join(build, "components/purnajual/produk-pembelian-garansi.js"),
  );
  const client = new QueryClient();
  client.setQueryData(["purnajual", "pembelian", 1], {
    data: [
      {
        orderNumber: "ORDER/1",
        status: "COMPLETED",
        items: [{ id: "item-1", productName: "Kamera Saya", quantity: 1 }],
      },
    ],
    meta: { totalPages: 2 },
  });
  try {
    const html = renderToStaticMarkup(
      createElement(
        QueryClientProvider,
        { client },
        createElement(ProdukPembelianGaransi),
      ),
    );
    assert.match(html, /Kamera Saya/);
    assert.match(html, /ORDER%2F1/);
    assert.match(html, /Halaman produk pembelian/);
    assert.match(html, /memeriksa nomor seri/);
  } finally {
    client.clear();
  }
});
