"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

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

import { STORE_CONTACT } from "@/features/informasi/bantuan.data";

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
  const nama = params.nama.trim();
  const subjek = params.subjek.trim();
  const pesan = params.pesan.trim();

  if (subjek) {
    return `Halo, admin ZugoCam! Saya ${nama}, saya ${subjek}; adapun ${pesan}`;
  }

  return `Halo, admin ZugoCam! Saya ${nama}; adapun ${pesan}`;
}

function ContactInfoCard({ item }: { item: KartuKontak }) {
  const Icon = item.icon;

  const content = (
    <div
      className={`flex items-center gap-3.5 rounded-none border border-[#171717] bg-white px-4 py-3.5 shadow-[3px_3px_0px_0px_#171717] transition-colors ${
        item.href ? "hover:bg-[#FFFBEB]" : ""
      }`}
    >
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-none ${
          item.highlight
            ? "bg-emerald-500 text-white"
            : "bg-[#F4F5F7] text-[#171717]"
        }`}
      >
        <Icon className="size-4" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#737987]">
          <T>{item.label}</T>
        </p>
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
  const { t } = useBahasa();

  const searchParams = useSearchParams();
  const pesananParam = searchParams.get("pesanan")?.trim() ?? "";

  const [nama, setNama] = useState("");
  const [subjek, setSubjek] = useState(() =>
    pesananParam ? `ingin bertanya terkait pesanan #${pesananParam}` : "",
  );
  const [pesan, setPesan] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<string | null>(null);

  useEffect(() => {
    if (pesananParam) {
      setSubjek((prev) =>
        prev.trim() ? prev : `ingin bertanya terkait pesanan #${pesananParam}`,
      );
    }
  }, [pesananParam]);

  const kartuKontak: KartuKontak[] = [
    {
      label: "WhatsApp (tercepat)",
      value: STORE_CONTACT.whatsappDisplay,
      icon: MessageCircle,
      highlight: true,
      ...(STORE_CONTACT.whatsappValid
        ? { href: `https://wa.me/${STORE_CONTACT.whatsappRaw}`, external: true }
        : {}),
    },
    {
      label: "Telepon",
      value: STORE_CONTACT.phoneDisplay,
      icon: Phone,
      ...(STORE_CONTACT.phoneValid
        ? { href: `tel:+${STORE_CONTACT.phoneRaw}` }
        : {}),
    },
    {
      label: "Email",
      value: STORE_CONTACT.email,
      icon: Mail,
      href: `mailto:${STORE_CONTACT.email}`,
    },
    {
      label: "Lokasi",
      value: STORE_CONTACT.address,
      icon: MapPin,
      href: "#store-maps",
    },
    {
      label: "Jam Operasional",
      value: STORE_CONTACT.hours,
      icon: Clock,
    },
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nama.trim() || !pesan.trim()) return;

    const text = buildWhatsAppMessage({ nama, subjek, pesan });
    setParsedPreview(text);

    if (!STORE_CONTACT.whatsappValid) {
      setWhatsappUrl(null);
      return;
    }

    const url = `https://wa.me/${STORE_CONTACT.whatsappRaw}?text=${encodeURIComponent(text)}`;
    setWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className="bg-white py-10 md:py-12">
        <div className="container-zugocam grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-3 lg:col-span-5">
            {kartuKontak.map((item) => (
              <ContactInfoCard key={item.label} item={item} />
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-none border border-[#171717] bg-white p-6 shadow-[4px_4px_0px_0px_#171717] sm:p-7">
              <h2 className="text-base font-black uppercase tracking-wide text-[#171717]">
                <T>{"Kirim Pesan"}</T>
              </h2>
              <p className="mt-1 text-xs text-[#525866]">
                <T>
                  {
                    "Isi form ini, lalu pesan otomatis terformat untuk dikirim ke WhatsApp resmi ZUGOCAM."
                  }
                </T>
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    <T>{"Nama "}</T>
                    <span className="text-[#9A7D00]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={nama}
                    onChange={(event) => setNama(event.target.value)}
                    placeholder={t("Nama Anda")}
                    className="w-full rounded-none border border-[#E5E7EB] px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-[#858B96] transition-all focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    <T>{"Subjek"}</T>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subjek}
                    onChange={(event) => setSubjek(event.target.value)}
                    placeholder={t("Mis. ingin tanya stok kamera mirrorless")}
                    className="w-full rounded-none border border-[#E5E7EB] px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-[#858B96] transition-all focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-bold text-[#171717]"
                  >
                    <T>{"Pesan "}</T>
                    <span className="text-[#9A7D00]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={pesan}
                    onChange={(event) => setPesan(event.target.value)}
                    placeholder={t("Tulis pesan Anda di sini...")}
                    className="w-full resize-y rounded-none border border-[#E5E7EB] px-3.5 py-2.5 text-xs text-[#171717] placeholder:text-[#858B96] transition-all focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-6 py-3 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-4" />
                  <span>
                    <T>{"Kirim via WhatsApp"}</T>
                  </span>
                </button>

                {whatsappUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-none border border-[#FFD400] bg-[#FFFBEB] px-3.5 py-2.5 text-[11px] text-[#171717]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="size-4 shrink-0 text-[#9A7D00]" />
                      <T>{"Pesan siap dikirim lewat WhatsApp."}</T>
                    </span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 font-extrabold underline"
                    >
                      <T>{"Buka Ulang"}</T>
                    </a>
                  </div>
                )}

                {!whatsappUrl && parsedPreview && (
                  <div className="space-y-2 rounded-none border border-[#FFD400] bg-[#FFFBEB] px-3.5 py-3 text-[11px] text-[#171717]">
                    <p className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="size-4 shrink-0 text-[#9A7D00]" />
                      <T>
                        {
                          "Format pesan WhatsApp siap (nomor WhatsApp env belum dikonfigurasi):"
                        }
                      </T>
                    </p>
                    <pre className="whitespace-pre-wrap rounded-none border border-[#E5E7EB] bg-white p-2.5 font-sans text-[11px] text-[#525866]">
                      {parsedPreview}
                    </pre>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <section id="store-maps" className="bg-white pb-14 pt-2">
        <div className="container-zugocam">
          <div className="relative overflow-hidden rounded-none border border-[#171717] bg-[#E5E7EB] shadow-[4px_4px_0px_0px_#171717]">
            {STORE_CONTACT.mapsEmbedUrl ? (
              <iframe
                title={t("Lokasi Store ZUGOCAM")}
                src={STORE_CONTACT.mapsEmbedUrl}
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
                  <span className="flex size-12 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-red-500 shadow-sm">
                    <MapPin className="size-6" />
                  </span>
                  <p className="text-xs font-extrabold text-[#171717]">
                    <T>{"Placement Google Maps"}</T>
                  </p>
                  <p className="max-w-xs text-[11px] text-[#525866]">
                    <T>{"Area peta lokasi toko. Isi"}</T>
                    <T> </T>
                    <code className="border border-[#E5E7EB] bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                      NEXT_PUBLIC_STORE_MAPS_EMBED_URL
                    </code>
                    <T> </T>
                    <T>{"untuk menampilkan Google Maps."}</T>
                  </p>
                </div>
              </div>
            )}

            <div className="z-10 m-4 rounded-none border border-[#171717] bg-white p-5 shadow-[4px_4px_0px_0px_#171717] sm:absolute sm:left-6 sm:top-1/2 sm:m-0 sm:w-72 sm:-translate-y-1/2">
              <div className="mb-3 flex size-10 items-center justify-center rounded-none bg-[#FFD400]">
                <MapPin className="size-5 text-[#171717]" />
              </div>

              <h3 className="text-sm font-black uppercase text-[#171717]">
                <T>{"Kunjungi Kami"}</T>
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#525866]">
                <T>
                  {
                    "Mampir ke lokasi kami atau buka rute langsung dari Google Maps."
                  }
                </T>
              </p>

              <ul className="mt-3.5 space-y-1.5 text-[11px] font-medium text-[#171717]">
                <li className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0 text-[#737987]" />
                  <span>
                    <T>{STORE_CONTACT.address}</T>
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-3.5 shrink-0 text-[#737987]" />
                  <span>
                    <T>{STORE_CONTACT.hours}</T>
                  </span>
                </li>
              </ul>

              {STORE_CONTACT.mapsExternalUrl ? (
                <a
                  href={STORE_CONTACT.mapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-none bg-[#171717] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-[#2c2c2c]"
                >
                  <ArrowRight className="size-3.5" />
                  <span>
                    <T>{"Buka di Google Maps"}</T>
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title={t("Link Google Maps belum diisi")}
                  className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-none bg-[#171717]/75 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white/80"
                >
                  <ArrowRight className="size-3.5" />
                  <span>
                    <T>{"Buka di Google Maps"}</T>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
