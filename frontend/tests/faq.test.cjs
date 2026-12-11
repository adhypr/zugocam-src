const { test, after, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const {
  QueryClient,
  MutationObserver,
  QueryObserver,
} = require("@tanstack/react-query");

const root = path.resolve(__dirname, "..");
const cache = path.join(root, "node_modules/.cache");
fs.mkdirSync(cache, { recursive: true });
const temporary = fs.mkdtempSync(path.join(cache, "zugocam-faq-test-"));
const build = path.join(temporary, "build");
const config = path.join(temporary, "tsconfig.json");
fs.writeFileSync(
  config,
  JSON.stringify({
    compilerOptions: {
      target: "ES2022",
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
    files: ["faq.api.ts"].map((file) =>
      path.join(root, "src/features/faq", file),
    ),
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

const originalFetch = globalThis.fetch;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
Object.defineProperty(globalThis, "window", { configurable: true, value: {} });
const { ambilFaqAdmin, simpanFaq, ambilFaqPublik } = require(
  path.join(build, "features/faq/faq.api.js"),
);
afterEach(() => {
  globalThis.fetch = originalFetch;
});
after(() => {
  if (originalWindow)
    Object.defineProperty(globalThis, "window", originalWindow);
  else delete globalThis.window;
  fs.rmSync(temporary, { recursive: true, force: true });
});
const faq = {
  id: "faq-1",
  question: "Garansi?",
  answer: "Hubungi toko.",
  category: "GARANSI",
  sortOrder: 1,
  status: "DRAFT",
};
test("editor mengirim perubahan FAQ ke endpoint admin dengan cookie sesi", async () => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return Response.json({ data: faq });
  };
  const { id, ...input } = faq;
  await simpanFaq(id, input);
  assert.equal(calls[0].url, "/api/v1/admin/faqs/faq-1");
  assert.equal(calls[0].options.method, "PATCH");
  assert.equal(calls[0].options.credentials, "include");
  assert.deepEqual(JSON.parse(calls[0].options.body), input);
  await simpanFaq(null, input);
  assert.equal(calls[1].url, "/api/v1/admin/faqs");
  assert.equal(calls[1].options.method, "POST");
});
test("filter admin mengirim halaman, pencarian dan status tanpa parameter ALL", async () => {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    return Response.json({ data: { faqs: [] } });
  };
  await ambilFaqAdmin(2, " garansi & retur ", "ARCHIVED");
  const query = new URL(urls[0], "https://example.test").searchParams;
  assert.equal(query.get("page"), "2");
  assert.equal(query.get("q"), "garansi & retur");
  assert.equal(query.get("status"), "ARCHIVED");
  await ambilFaqAdmin(1, "", "ALL");
  assert.equal(
    new URL(urls[1], "https://example.test").searchParams.has("status"),
    false,
  );
});
test("FAQ pembeli mengambil seluruh halaman dan meneruskan sinyal pembatalan", async () => {
  const signal = new AbortController().signal;
  const pages = [];
  globalThis.fetch = async (url, options) => {
    assert.equal(options.signal, signal);
    const page = Number(
      new URL(url, "https://example.test").searchParams.get("page"),
    );
    pages.push(page);
    return Response.json({
      data: { faqs: [{ ...faq, id: `faq-${page}`, status: "PUBLISHED" }] },
      meta: { pagination: { totalPages: 2 } },
    });
  };
  const data = await ambilFaqPublik(signal);
  assert.deepEqual(pages, [1, 2]);
  assert.deepEqual(
    data.map((item) => item.id),
    ["faq-1", "faq-2"],
  );
});
for (const status of [401, 403, 500]) {
  test(`gagal simpan HTTP ${status} tetap dianggap gagal`, async () => {
    globalThis.fetch = async () =>
      Response.json({ message: "Gagal menyimpan FAQ" }, { status });
    const { id, ...input } = faq;
    await assert.rejects(
      simpanFaq(id, input),
      (error) => error.status === status,
    );
  });
}
test("respons publik kosong tidak diganti dengan data FAQ statis", async () => {
  globalThis.fetch = async () =>
    Response.json({
      data: { faqs: [] },
      meta: { pagination: { totalPages: 0 } },
    });
  assert.deepEqual(await ambilFaqPublik(), []);
});
test("kegagalan halaman publik berikutnya tidak menampilkan daftar parsial sebagai lengkap", async () => {
  let count = 0;
  globalThis.fetch = async () =>
    ++count === 1
      ? Response.json({
          data: { faqs: [faq] },
          meta: { pagination: { totalPages: 2 } },
        })
      : Response.json({ message: "Server gagal" }, { status: 500 });
  await assert.rejects(ambilFaqPublik());
});
