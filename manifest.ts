import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "پیرانه | زیست‌بوم خودشناسی و رشد انسان",
    short_name: "پیرانه",
    description: "زیست‌بوم خودشناسی، ژرف‌اندیشی، ارزیابی، تمرین و رشد انسان",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7f6",
    theme_color: "#142c2d",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><rect width='128' height='128' rx='28' fill='%23142c2d'/><rect x='10' y='10' width='108' height='108' rx='22' fill='none' stroke='%23c18b43' stroke-width='3'/><text x='64' y='78' text-anchor='middle' font-size='58' font-family='Tahoma,sans-serif' font-weight='bold' fill='%23d7eee6'>پ</text></svg>",
        sizes: "128x128",
        type: "image/svg+xml",
      },
    ],
  };
}
