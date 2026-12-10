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
const temporary = fs.mkdtempSync(path.join(cache, "zugocam-auth-test-"));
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
    files: ["autentikasi.api.ts", "autentikasi.cache.ts"].map((file) =>
      path.join(root, "src/features/autentikasi", file),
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
const { loginPengguna, registrasiPengguna } = require(
  path.join(build, "features/autentikasi/autentikasi.api.js"),
);
const { perbaruiSesi, kunciAutentikasi } = require(
  path.join(build, "features/autentikasi/autentikasi.cache.js"),
);
const { ApiError } = require(path.join(build, "lib/api-client.js"));

afterEach(() => {
  globalThis.fetch = originalFetch;
});
after(() => {
  if (originalWindow)
    Object.defineProperty(globalThis, "window", originalWindow);
  else delete globalThis.window;
  fs.rmSync(temporary, { recursive: true, force: true });
});

function pengguna(role = "CUSTOMER") {
  return {
    id: role,
    name: role,
    email: `${role}@example.test`,
    phone: null,
    role,
    createdAt: "2026-12-10T00:00:00Z",
  };
}

for (const role of ["CUSTOMER", "ADMIN"]) {
  test(`login ${role} harus memverifikasi cookie lewat origin web sebelum menyimpan sesi`, async () => {
    const user = pengguna(role);
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url, options });
      return Response.json({ success: true, data: { user } });
    };
    const client = new QueryClient();
    const mutation = new MutationObserver(client, {
      mutationFn: loginPengguna,
      onSuccess: (respons) => perbaruiSesi(client, respons.data.user),
    });
    await mutation.mutate({ email: user.email, password: "example-password" });
    assert.deepEqual(
      calls.map(({ url }) => url),
      ["/api/v1/auth/login", "/api/v1/auth/me"],
    );
    for (const { options } of calls) {
      assert.equal(options.credentials, "include");
      assert.equal(options.cache, "no-store");
    }
    assert.equal(client.getQueryData(kunciAutentikasi.profil()).id, user.id);
    client.clear();
  });
}

for (const [label, mutationFn] of [
  ["login", loginPengguna],
  ["registrasi", registrasiPengguna],
]) {
  test(`${label} tidak boleh dianggap berhasil jika cookie sesi tidak terbaca`, async () => {
    let call = 0;
    globalThis.fetch = async () =>
      ++call === 1
        ? Response.json({ success: true, data: { user: pengguna() } })
        : Response.json(
            {
              error: {
                code: "INVALID_SESSION",
                message: "Sesi pengguna tidak valid.",
              },
            },
            { status: 401 },
          );
    const client = new QueryClient();
    const mutation = new MutationObserver(client, {
      mutationFn,
      onSuccess: (respons) => perbaruiSesi(client, respons.data.user),
    });
    await assert.rejects(
      mutation.mutate({
        name: "Contoh",
        email: "test@example.test",
        password: "example-password",
      }),
      (error) => error instanceof ApiError && error.status === 401,
    );
    assert.equal(client.getQueryData(kunciAutentikasi.profil()), undefined);
    client.clear();
  });
}

test("login mengulang profil yang sebelumnya gagal 401", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const key = ["pengguna", "profil"];
  let loggedIn = false;
  let calls = 0;
  const observer = new QueryObserver(client, {
    queryKey: key,
    queryFn: async () => {
      calls++;
      if (!loggedIn) throw new ApiError("Belum login", 401);
      return { data: pengguna() };
    },
  });
  await assert.rejects(client.fetchQuery(observer.options));
  const unsubscribe = observer.subscribe(() => {});
  loggedIn = true;
  await perbaruiSesi(client, pengguna());
  assert.equal(client.getQueryState(key).status, "success");
  assert.equal(client.getQueryData(key).data.id, "CUSTOMER");
  assert.ok(calls >= 2);
  unsubscribe();
  client.clear();
});

test("pergantian akun dan logout membuang profil, alamat, serta pesanan sesi sebelumnya", async () => {
  const client = new QueryClient();
  for (const nextUser of [pengguna(), null]) {
    client.setQueryData(kunciAutentikasi.profil(), pengguna("ADMIN"));
    for (const key of [
      ["pengguna", "profil"],
      ["pengguna", "alamat"],
      ["pesanan", "daftar"],
    ]) {
      client.setQueryData(key, { pemilik: "ADMIN" });
    }
    await perbaruiSesi(client, nextUser);
    assert.deepEqual(client.getQueryData(kunciAutentikasi.profil()), nextUser);
    assert.equal(client.getQueryData(["pengguna", "profil"]), undefined);
    assert.equal(client.getQueryData(["pengguna", "alamat"]), undefined);
    assert.equal(client.getQueryData(["pesanan", "daftar"]), undefined);
  }
  client.clear();
});
