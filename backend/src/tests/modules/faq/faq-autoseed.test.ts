import { beforeEach, describe, expect, it, vi } from "vitest";

import type { FaqRepository } from "../../../modules/faq/faq.repository.js";
import { DAFTAR_FAQ_BAWAAN } from "../../../modules/faq/faq.seed.js";
import {
  FaqService,
  resetStatusAutoSeedFaq,
} from "../../../modules/faq/faq.service.js";

function buatMockRepo(initialCount: number) {
  const createMany = vi.fn(async () => DAFTAR_FAQ_BAWAAN.length);
  const hitung = vi.fn(async (where: Record<string, unknown>) =>
    Object.keys(where).length === 0 ? initialCount : 17,
  );
  const daftarPublik = vi.fn(async () => []);
  const daftarKategoriPublik = vi.fn(async () => []);
  const daftarAdmin = vi.fn(async () => []);

  return {
    repo: {
      hitung,
      createMany,
      daftarPublik,
      daftarKategoriPublik,
      daftarAdmin,
    } as unknown as FaqRepository,
    spies: {
      hitung,
      createMany,
      daftarPublik,
      daftarAdmin,
    },
  };
}

describe("FaqService auto-seed FAQ bawaan", () => {
  beforeEach(() => {
    resetStatusAutoSeedFaq();
  });

  it("mengisi 17 FAQ bawaan ketika tabel FAQ masih kosong", async () => {
    const { repo, spies } = buatMockRepo(0);
    const service = new FaqService(repo);

    await service.daftarPublik({
      page: 1,
      limit: 50,
      sort: "urutan",
    });

    expect(spies.hitung).toHaveBeenCalledWith({});
    expect(spies.createMany).toHaveBeenCalledTimes(1);
    const firstCall = spies.createMany.mock.calls[0] as unknown[] | undefined;
    const inserted = (firstCall?.[0] as unknown[] | undefined) ?? [];
    expect(inserted).toHaveLength(17);

    // Panggilan kedua pada boot yang sama tidak menjalankan auto-seed ulang.
    await service.daftarAdmin({ page: 1, limit: 10 });
    expect(spies.createMany).toHaveBeenCalledTimes(1);
  });

  it("tidak menimpa FAQ jika tabel sudah berisi data", async () => {
    const { repo, spies } = buatMockRepo(3);
    const service = new FaqService(repo);

    await service.daftarPublik({
      page: 1,
      limit: 20,
      sort: "urutan",
    });

    expect(spies.hitung).toHaveBeenCalledWith({});
    expect(spies.createMany).not.toHaveBeenCalled();
  });
});
