"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LoaderCircle, ShieldAlert } from "lucide-react";

import { HeaderAdmin } from "@/components/admin/header-admin";
import { SidebarAdmin } from "@/components/admin/sidebar-admin";
import { useProfilPengguna } from "@/features/pengguna/pengguna.hooks";
import { ApiError } from "@/lib/api-client";

interface AdminShellProps {
  readonly children: ReactNode;
}

/**
 * Kerangka antarmuka admin back-office sekaligus penjaga akses role ADMIN.
 */
export function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const profilQuery = useProfilPengguna();
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false);

  const profil = profilQuery.data?.data;
  const belumLogin =
    profilQuery.isError &&
    (!(profilQuery.error instanceof ApiError) ||
      profilQuery.error.status === 401);
  const bukanAdmin = Boolean(profil && profil.role !== "ADMIN");

  useEffect(() => {
    if (belumLogin) {
      const targetRedirect = pathname || "/admin";
      router.replace(`/masuk?redirect=${encodeURIComponent(targetRedirect)}`);
      return;
    }

    if (bukanAdmin) {
      router.replace("/");
    }
  }, [belumLogin, bukanAdmin, pathname, router]);

  if (profilQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 text-[#171717]">
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle className="size-7 animate-spin text-[#171717]" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#525252]">
            Memeriksa akses administrator...
          </p>
        </div>
      </div>
    );
  }

  if (!profil || profil.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 text-[#171717]">
        <div className="w-full max-w-md border border-[#171717] bg-white p-8 text-center shadow-[4px_4px_0px_0px_#171717]">
          <div className="mx-auto flex size-14 items-center justify-center border border-[#171717] bg-red-50 text-red-600">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="mt-5 text-lg font-black uppercase tracking-tight text-[#171717]">
            Akses Khusus Administrator
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#525252]">
            {belumLogin
              ? "Silakan masuk menggunakan akun administrator untuk mengakses panel back-office."
              : "Akun pelanggan tidak memiliki izin untuk membuka halaman admin. Mengalihkan ke toko..."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={belumLogin ? "/masuk" : "/"}
              className="inline-flex h-10 items-center justify-center border border-[#171717] bg-[#FFD400] px-5 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#F2C900]"
            >
              {belumLogin ? "Masuk Sekarang" : "Kembali ke Toko"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#171717]">
      <HeaderAdmin
        menuTerbuka={menuMobileTerbuka}
        onToggleMenu={() => setMenuMobileTerbuka((prev) => !prev)}
      />

      <div className="flex min-h-[calc(100vh-4rem)]">
        <SidebarAdmin
          terbukaMobile={menuMobileTerbuka}
          onTutupMobile={() => setMenuMobileTerbuka(false)}
        />

        <main className="min-w-0 flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
