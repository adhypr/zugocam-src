const { test, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const root = path.resolve(__dirname, "..");
const cache = path.join(root, "node_modules/.cache");
fs.mkdirSync(cache, { recursive: true });
const temporary = fs.mkdtempSync(path.join(cache, "zugocam-i18n-test-"));
const config = path.join(temporary, "tsconfig.json");
fs.writeFileSync(
  config,
  JSON.stringify({
    compilerOptions: {
      target: "ES2022",
      module: "Node16",
      moduleResolution: "Node16",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      esModuleInterop: true,
      resolveJsonModule: true,
      rootDir: path.join(root, "src/i18n"),
      outDir: path.join(temporary, "build"),
    },
    include: [
      "translate.ts",
      "language.store.ts",
      "text.tsx",
      "error-messages.ts",
    ].map((file) => path.join(root, "src/i18n", file)),
  }),
);
const compilation = spawnSync(
  path.join(root, "node_modules/.bin/tsc"),
  ["-p", config],
  { cwd: root, encoding: "utf8" },
);
assert.equal(compilation.status, 0, compilation.stdout + compilation.stderr);

const dictionary = require("../src/i18n/messages/en.json");
const { terjemahkanTeks } = require(path.join(temporary, "build/translate.js"));
const {
  useBahasaStore,
  t,
  getIntlLocale,
  KUNCI_BAHASA,
  pulihkanBahasaTersimpan,
} = require(path.join(temporary, "build/language.store.js"));
const { T } = require(path.join(temporary, "build/text.js"));
const { lokalkanPesanErrorApi } = require(
  path.join(temporary, "build/error-messages.js"),
);
const originalStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage",
);
let values;

beforeEach(() => {
  values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  });
  useBahasaStore.setState({ bahasa: "id" });
});

after(() => {
  if (originalStorage)
    Object.defineProperty(globalThis, "localStorage", originalStorage);
  else delete globalThis.localStorage;
  fs.rmSync(temporary, { recursive: true, force: true });
});

test("seluruh kamus mempertahankan teks Indonesia dan memiliki terjemahan Inggris", () => {
  for (const [source, target] of Object.entries(dictionary)) {
    assert.equal(terjemahkanTeks(source, "id"), source);
    assert.equal(terjemahkanTeks(source, "en"), target);
    assert.ok(target.trim(), source);
    assert.deepEqual(
      [...source.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort(),
      [...target.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort(),
      source,
    );
  }
});

test("jumlah, nama produk, dan nomor pesanan tetap utuh dalam kalimat dinamis", () => {
  for (const [source, target] of Object.entries(dictionary).filter(([key]) =>
    /\{\d+\}/.test(key),
  )) {
    const fill = (value) =>
      value.replace(/\{(\d+)\}/g, (_, index) => `VALUE_${index}`);
    assert.equal(terjemahkanTeks(fill(source), "en"), fill(target), source);
  }
  assert.equal(
    terjemahkanTeks("Sony A7 IV ditambahkan ke keranjang.", "en"),
    "Sony A7 IV added to cart.",
  );
});

test("teks tidak dikenal, URL, input pelanggan, dan key prototype tidak berubah", () => {
  for (const value of [
    "Sony A7 IV",
    "ZGO-123",
    "/produk?kategori=lensa",
    "CUSTOMER_NAME",
    "constructor",
    "__proto__",
    "toString",
  ]) {
    assert.equal(terjemahkanTeks(value, "en"), value);
  }
});

test("spasi antarbagian kalimat tetap dipertahankan", () => {
  assert.equal(terjemahkanTeks(" Produk ", "en"), " Products ");
  assert.equal(
    terjemahkanTeks("Metode\n  Pembayaran", "en"),
    "Payment Methods",
  );
});

test("pilihan bahasa disimpan dan dipulihkan setelah reload", () => {
  useBahasaStore.getState().setBahasa("en");
  assert.equal(values.get(KUNCI_BAHASA), "en");
  useBahasaStore.setState({ bahasa: "id" });
  pulihkanBahasaTersimpan();
  assert.equal(t("Beranda"), "Home");
  assert.equal(getIntlLocale(), "en-US");
});

test("preferensi tidak valid dan storage diblokir tidak merusak pemilih bahasa", () => {
  values.set(KUNCI_BAHASA, "invalid");
  pulihkanBahasaTersimpan();
  assert.equal(t("Beranda"), "Beranda");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Blocked");
    },
  });
  useBahasaStore.getState().setBahasa("en");
  assert.equal(t("Beranda"), "Home");
  pulihkanBahasaTersimpan();
  assert.equal(t("Beranda"), "Home");
});

test("callback lama membaca bahasa terbaru dan dapat kembali ke Indonesia", () => {
  const callback = () => t("Tambah ke Keranjang");
  useBahasaStore.getState().setBahasa("en");
  assert.equal(callback(), "Add to Cart");
  useBahasaStore.getState().setBahasa("id");
  assert.equal(callback(), "Tambah ke Keranjang");
  assert.equal(getIntlLocale(), "id-ID");
});

test("komponen teks mendukung markup server dan melakukan escaping data", () => {
  useBahasaStore.getState().setBahasa("en");
  assert.equal(
    renderToStaticMarkup(createElement(T, null, "Keranjang")),
    "Cart",
  );
  const result = renderToStaticMarkup(
    createElement(
      T,
      null,
      "<script>alert(1)</script> ditambahkan ke keranjang.",
    ),
  );
  assert.ok(result.includes("&lt;script&gt;"));
  assert.ok(!result.includes("<script>"));
});

test("FAQ frontend dapat ditemukan menggunakan kata kunci bahasa Inggris", () => {
  assert.ok(
    terjemahkanTeks("Bagaimana kebijakan retur & klaim garansi?", "en")
      .toLowerCase()
      .includes("warranty"),
  );
});

test("pesan error API diterjemahkan sesuai bahasa aktif kecuali pada rute admin", () => {
  useBahasaStore.getState().setBahasa("id");
  assert.equal(
    lokalkanPesanErrorApi({
      message: "Email atau password tidak valid.",
      status: 401,
      code: "INVALID_CREDENTIALS",
    }),
    "Email atau password tidak valid.",
  );

  useBahasaStore.getState().setBahasa("en");
  assert.equal(
    lokalkanPesanErrorApi({
      message: "Email atau password tidak valid.",
      status: 401,
      code: "INVALID_CREDENTIALS",
    }),
    "Invalid email or password.",
  );

  assert.equal(
    lokalkanPesanErrorApi({
      message: "Stok Sony A7 IV tidak mencukupi.",
      status: 409,
      code: "CHECKOUT_INSUFFICIENT_STOCK",
    }),
    "Insufficient stock for Sony A7 IV.",
  );

  assert.equal(
    lokalkanPesanErrorApi({
      message: "Kode internal tak dikenal dari server",
      status: 429,
      code: "UNKNOWN_CUSTOM_CODE",
    }),
    "Too many requests. Please wait a moment and try again.",
  );

  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: { location: { pathname: "/admin/pesanan" } },
    });
    assert.equal(
      lokalkanPesanErrorApi({
        message: "Pesanan tidak ditemukan.",
        status: 404,
        code: "ORDER_NOT_FOUND",
      }),
      "Pesanan tidak ditemukan.",
    );
  } finally {
    if (originalWindow)
      Object.defineProperty(globalThis, "window", originalWindow);
    else delete globalThis.window;
  }
});
