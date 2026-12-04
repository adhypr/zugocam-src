"use client";

import { useState, type FormEvent } from "react";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

const WHATSAPP_RAW =
  process.env.NEXT_PUBLIC_STORE_WHATSAPP?.replace(/\D/g, "") ?? "";

const WHATSAPP_DISPLAY = process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim() ?? "";

const PHONE_DISPLAY =
  process.env.NEXT_PUBLIC_STORE_PHONE?.trim() || WHATSAPP_DISPLAY;

const PHONE_RAW = PHONE_DISPLAY.replace(/\D/g, "");

const EMAIL_TOKO = process.env.NEXT_PUBLIC_STORE_EMAIL?.trim() ?? "";

const LOKASI_TOKO = process.env.NEXT_PUBLIC_STORE_ADDRESS?.trim() ?? "";

const JAM_OPERASIONAL = process.env.NEXT_PUBLIC_STORE_HOURS?.trim() ?? "";

const MAPS_EMBED_URL =
  process.env.NEXT_PUBLIC_STORE_MAPS_EMBED_URL?.trim() ?? "";

const MAPS_EXTERNAL_URL = process.env.NEXT_PUBLIC_STORE_MAPS_URL?.trim() ?? "";

interface KartuKontak {
  label: string;
  value: string;
  icon: LucideIcon;
  highlight?: boolean;
  href?: string;
  external?: boolean;
}

/**
 * Menyusun format teks pesan terstruktur untuk dikirim ke WhatsApp.
 */
function buildWhatsAppMessage(params: {
  nama: string;
  subjek: string;
  pesan: string;
}): string {
  return [
    "Halo ZUGOCAM!",
    `Nama: ${params.nama.trim()}`,
    params.subjek.trim() ? `Subjek: ${params.subjek.trim()}` : null,
    `Pesan: ${params.pesan.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function ContactInfoCard({ item }: { item: KartuKontak }) {
  const Icon = item.icon;

  const content = (
    <div className="flex items-center gap-3.5 rounded-2xl border border-gray-200/80 bg-white px-4 py-3.5 shadow-2xs transition-colors hover:border-[#FFD400]">
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
          item.highlight
            ? "bg-emerald-500 text-white"
            : "bg-gray-100 text-[#171717]"
        }`}
      >
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-gray-500">{item.label}</p>
        <p className="mt-0.5 truncate text-xs font-extrabold text-[#171717]">
          {item.value}
        </p>
      </div>
    </div>
  );

  if (!item.href) {
    return <div>{content}</div>;
  }

  return (
    <a
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      className="block"
    >
      {content}
    </a>
  );
}

/**
 * Komponen informasi kontak ZUGOCAM, form kirim pesan WhatsApp,
 * serta area placement Google Maps toko.
 */
export function InformasiKontak() {
  const [nama, setNama] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<string | null>(null);

  const whatsappValid = /^[1-9]\d{7,14}$/.test(WHATSAPP_RAW);
  const phoneValid = /^[1-9]\d{7,14}$/.test(PHONE_RAW);

  const kartuKontak: KartuKontak[] = [
    {
      label: "WhatsApp (tercepat)",
      value: whatsappValid
        ? WHATSAPP_DISPLAY || `+${WHATSAPP_RAW}`
        : "Belum diisi",
      icon: MessageCircle,
      highlight: true,
      ...(whatsappValid
        ? { href: `https://wa.me/${WHATSAPP_RAW}`, external: true }
        : {}),
    },
    {
      label: "Telepon",
      value: PHONE_DISPLAY || "Belum diisi",
      icon: Phone,
      ...(phoneValid ? { href: `tel:+${PHONE_RAW}` } : {}),
    },
    {
      label: "Email",
      value: EMAIL_TOKO || "Belum diisi",
      icon: Mail,
      ...(EMAIL_TOKO ? { href: `mailto:${EMAIL_TOKO}` } : {}),
    },
    {
      label: "Lokasi",
      value: LOKASI_TOKO || "Belum diisi",
      icon: MapPin,
      href: "#store-maps",
    },
    {
      label: "Jam Operasional",
      value: JAM_OPERASIONAL || "Belum diisi",
      icon: Clock,
    },
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nama.trim() || !pesan.trim()) return;

    const text = buildWhatsAppMessage({ nama, subjek, pesan });
    setParsedPreview(text);

    if (!whatsappValid) {
      setWhatsappUrl(null);
      return;
    }

    const url = `https://wa.me/${WHATSAPP_RAW}?text=${encodeURIComponent(text)}`;
    setWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className="bg-white px-4 py-12 md:py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-3 lg:col-span-5">
            {kartuKontak.map((item) => (
              <ContactInfoCard key={item.label} item={item} />
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-7">
              <h2 className="text-base font-extrabold text-[#171717]">
                Kirim pesan
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Isi form ini, lalu pesan otomatis terkirim ke WhatsApp kami.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    Nama <span className="text-[#C99700]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={nama}
                    onChange={(event) => setNama(event.target.value)}
                    placeholder="Nama Anda"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-gray-400 transition-all focus:border-[#FFD400] focus:outline-none focus:ring-2 focus:ring-[#FFD400]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    Subjek
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subjek}
                    onChange={(event) => setSubjek(event.target.value)}
                    placeholder="Mis. Tanya stok kamera / pre-order lensa"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-gray-400 transition-all focus:border-[#FFD400] focus:outline-none focus:ring-2 focus:ring-[#FFD400]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    Pesan <span className="text-[#C99700]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={pesan}
                    onChange={(event) => setPesan(event.target.value)}
                    placeholder="Tulis pesan Anda di sini..."
                    className="w-full resize-y rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-gray-400 transition-all focus:border-[#FFD400] focus:outline-none focus:ring-2 focus:ring-[#FFD400]/25"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD400] px-6 py-3 text-xs font-extrabold text-[#171717] shadow-xs transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-4" />
                  <span>Kirim via WhatsApp</span>
                </button>

                {whatsappUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FFD400] bg-[#FEF9C3]/70 px-3.5 py-2.5 text-[11px] text-[#171717]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="size-4 shrink-0 text-[#C99700]" />
                      Pesan siap dikirim lewat WhatsApp.
                    </span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 font-extrabold underline"
                    >
                      Buka Ulang
                    </a>
                  </div>
                )}

                {!whatsappUrl && parsedPreview && (
                  <div className="space-y-2 rounded-xl border border-[#FFD400] bg-[#FEF9C3]/60 px-3.5 py-3 text-[11px] text-[#171717]">
                    <p className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="size-4 shrink-0 text-[#C99700]" />
                      Format pesan WhatsApp siap (nomor WhatsApp toko belum
                      diisi):
                    </p>
                    <pre className="whitespace-pre-wrap rounded-lg bg-white/80 p-2.5 font-sans text-[11px] text-gray-700">
                      {parsedPreview}
                    </pre>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <section id="store-maps" className="bg-white px-4 pb-16 pt-2">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl border border-gray-200/90 bg-[#E5E7EB] shadow-sm">
            {MAPS_EMBED_URL ? (
              <iframe
                title="Lokasi Store ZUGOCAM"
                src={MAPS_EMBED_URL}
                className="block h-[380px] w-full border-0 md:h-[420px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="relative flex h-[380px] w-full items-center justify-center bg-[#EDF0F3] md:h-[420px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-45 [background-image:linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] [background-size:48px_48px]"
                />
                <div className="relative z-0 flex flex-col items-center gap-2 px-4 text-center sm:pl-56">
                  <span className="flex size-12 items-center justify-center rounded-full bg-white text-red-500 shadow-md">
                    <MapPin className="size-6" />
                  </span>
                  <p className="text-xs font-extrabold text-[#171717]">
                    Placement Google Maps
                  </p>
                  <p className="max-w-xs text-[11px] text-gray-500">
                    Area peta lokasi toko. Isi{" "}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold">
                      NEXT_PUBLIC_STORE_MAPS_EMBED_URL
                    </code>{" "}
                    untuk menampilkan Google Maps.
                  </p>
                </div>
              </div>
            )}

            <div className="z-10 m-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-xl sm:absolute sm:left-6 sm:top-1/2 sm:m-0 sm:w-72 sm:-translate-y-1/2">
              <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[#FFD400] shadow-2xs">
                <MapPin className="size-5 text-[#171717]" />
              </div>

              <h3 className="text-sm font-black text-[#171717]">
                Kunjungi kami
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                Mampir ke lokasi kami atau buka rute langsung dari Google Maps.
              </p>

              <ul className="mt-3.5 space-y-1.5 text-[11px] font-medium text-[#171717]">
                <li className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0 text-gray-400" />
                  <span>{LOKASI_TOKO || "Lokasi belum diisi"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-3.5 shrink-0 text-gray-400" />
                  <span>
                    {JAM_OPERASIONAL || "Jam operasional belum diisi"}
                  </span>
                </li>
              </ul>

              {MAPS_EXTERNAL_URL ? (
                <a
                  href={MAPS_EXTERNAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#171717] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#2c2c2c]"
                >
                  <ArrowRight className="size-3.5" />
                  <span>Buka di Google Maps</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Link Google Maps belum diisi"
                  className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-[#171717]/75 px-4 py-2.5 text-xs font-extrabold text-white/80 shadow-xs"
                >
                  <ArrowRight className="size-3.5" />
                  <span>Buka di Google Maps</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
