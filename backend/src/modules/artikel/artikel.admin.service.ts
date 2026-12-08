import type {
  Article,
  Prisma,
  PrismaClient,
} from "../../generated/prisma/client.js";

import { AppError } from "../../shared/errors/app-error.js";

import type {
  BuatArtikelAdminInput,
  DaftarArtikelAdminQuery,
  UbahArtikelAdminInput,
} from "./artikel.admin.schema.js";

export interface ArtikelAdminItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  author: string | null;
  thumbnailUrl: string | null;
  coverImageUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function normalisasiSlug(teks: string): string {
  const slug = teks
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180)
    .replace(/-+$/g, "");

  return slug || "artikel";
}

function serialisasiArtikelAdmin(article: Article): ArtikelAdminItem {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    category: article.category,
    author: article.author,
    thumbnailUrl: article.thumbnailUrl,
    coverImageUrl: article.thumbnailUrl,
    status: article.status,
    publishedAt: article.publishedAt ? article.publishedAt.toISOString() : null,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  };
}

/**
 * Mengelola operasi CRUD artikel untuk administrator.
 */
export class ArtikelAdminService {
  constructor(private readonly prisma: PrismaClient) {}

  private async selesaikanSlugUnik(
    title: string,
    explicitSlug?: string | null,
    excludeId?: string,
  ): Promise<string> {
    if (explicitSlug !== undefined && explicitSlug !== null) {
      const candidate = normalisasiSlug(explicitSlug);
      const existing = await this.prisma.article.findFirst({
        where: {
          slug: candidate,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });

      if (existing) {
        throw new AppError(
          "Slug artikel sudah digunakan oleh artikel lain.",
          409,
          "ARTICLE_SLUG_CONFLICT",
        );
      }

      return candidate;
    }

    const baseSlug = normalisasiSlug(title);
    let candidate = baseSlug;
    let counter = 2;

    while (counter <= 100) {
      const existing = await this.prisma.article.findFirst({
        where: {
          slug: candidate,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      });

      if (!existing) {
        return candidate;
      }

      const suffix = `-${counter}`;
      candidate = `${baseSlug.slice(0, 191 - suffix.length)}${suffix}`;
      counter += 1;
    }

    return `${baseSlug.slice(0, 175)}-${Date.now().toString(36)}`;
  }

  async daftar(query: DaftarArtikelAdminQuery) {
    const skip = (query.page - 1) * query.limit;

    const where: Prisma.ArticleWhereInput = {
      ...(query.status !== "ALL" ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { slug: { contains: query.search } },
              { excerpt: { contains: query.search } },
              { category: { contains: query.search } },
              { author: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [articles, totalItems, publishedCount, draftCount] =
      await Promise.all([
        this.prisma.article.findMany({
          where,
          orderBy: [
            { updatedAt: "desc" },
            { createdAt: "desc" },
            { id: "desc" },
          ],
          skip,
          take: query.limit,
        }),
        this.prisma.article.count({ where }),
        this.prisma.article.count({ where: { status: "PUBLISHED" } }),
        this.prisma.article.count({ where: { status: "DRAFT" } }),
      ]);

    const totalPages =
      totalItems === 0 ? 1 : Math.ceil(totalItems / query.limit);

    return {
      data: articles.map(serialisasiArtikelAdmin),
      meta: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
      },
      stats: {
        total: publishedCount + draftCount,
        published: publishedCount,
        draft: draftCount,
      },
    };
  }

  async buat(input: BuatArtikelAdminInput): Promise<ArtikelAdminItem> {
    const slug = await this.selesaikanSlugUnik(input.title, input.slug);

    const parsedDate =
      input.publishedAt !== undefined && input.publishedAt !== null
        ? new Date(input.publishedAt)
        : null;

    const publishedAt =
      input.status === "PUBLISHED" ? (parsedDate ?? new Date()) : parsedDate;

    const created = await this.prisma.article.create({
      data: {
        title: input.title,
        slug,
        excerpt: input.excerpt ?? null,
        content: input.content,
        category: input.category ?? null,
        author: input.author ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        status: input.status,
        publishedAt,
      },
    });

    return serialisasiArtikelAdmin(created);
  }

  async ubah(
    id: string,
    input: UbahArtikelAdminInput,
  ): Promise<ArtikelAdminItem> {
    const existing = await this.prisma.article.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError("Artikel tidak ditemukan.", 404, "ARTICLE_NOT_FOUND");
    }

    const nextSlug =
      input.slug !== undefined && input.slug !== null
        ? await this.selesaikanSlugUnik(
            input.title ?? existing.title,
            input.slug,
            id,
          )
        : existing.slug;

    const nextStatus = input.status ?? existing.status;

    let nextPublishedAt = existing.publishedAt;
    if (input.publishedAt !== undefined) {
      nextPublishedAt =
        input.publishedAt !== null ? new Date(input.publishedAt) : null;
    }

    // Pastikan artikel berstatus PUBLISHED selalu memiliki tanggal terbit agar tampil di publik.
    if (nextStatus === "PUBLISHED" && !nextPublishedAt) {
      nextPublishedAt = new Date();
    }

    const updated = await this.prisma.article.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(nextSlug !== existing.slug ? { slug: nextSlug } : {}),
        ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
        ...(input.content !== undefined ? { content: input.content } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.author !== undefined ? { author: input.author } : {}),
        ...(input.thumbnailUrl !== undefined
          ? { thumbnailUrl: input.thumbnailUrl }
          : {}),
        status: nextStatus,
        publishedAt: nextPublishedAt,
      },
    });

    return serialisasiArtikelAdmin(updated);
  }

  async hapus(id: string): Promise<void> {
    const existing = await this.prisma.article.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError("Artikel tidak ditemukan.", 404, "ARTICLE_NOT_FOUND");
    }

    await this.prisma.article.delete({
      where: { id },
    });
  }
}
