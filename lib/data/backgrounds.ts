import type { BackgroundAsset, ImageDimensionKey } from "@/lib/types";

export const imageDimensions: Record<
  ImageDimensionKey,
  { width: number; height: number; label: string; usage: string }
> = {
  square: {
    width: 1080,
    height: 1080,
    label: "مربع",
    usage: "منشورات إنستغرام وفيسبوك",
  },
  portrait: {
    width: 1080,
    height: 1350,
    label: "عمودي",
    usage: "منشورات إنستغرام العمودية",
  },
  story: {
    width: 1080,
    height: 1920,
    label: "قصة",
    usage: "قصص إنستغرام وفيسبوك",
  },
};

export const backgrounds: BackgroundAsset[] = [
  {
    id: "beige-01",
    name: "بيج دافئ",
    category: "minimal",
    thumbnail: "/backgrounds/beige/thumbnail.webp",
    sizes: {
      square: "/backgrounds/beige/square.webp",
      portrait: "/backgrounds/beige/portrait.webp",
      story: "/backgrounds/beige/story.webp",
    },
    active: true,
  },
  {
    id: "green-01",
    name: "أخضر هادئ",
    category: "nature",
    thumbnail: "/backgrounds/green/thumbnail.webp",
    sizes: {
      square: "/backgrounds/green/square.webp",
      portrait: "/backgrounds/green/portrait.webp",
      story: "/backgrounds/green/story.webp",
    },
    active: true,
  },
  {
    id: "lavender-01",
    name: "لافندر ناعم",
    category: "minimal",
    thumbnail: "/backgrounds/lavender/thumbnail.webp",
    sizes: {
      square: "/backgrounds/lavender/square.webp",
      portrait: "/backgrounds/lavender/portrait.webp",
      story: "/backgrounds/lavender/story.webp",
    },
    active: true,
  },
  {
    id: "ramadan-01",
    name: "رمضان",
    category: "occasion",
    thumbnail: "/backgrounds/ramadan/thumbnail.webp",
    sizes: {
      square: "/backgrounds/ramadan/square.webp",
      portrait: "/backgrounds/ramadan/portrait.webp",
      story: "/backgrounds/ramadan/story.webp",
    },
    active: true,
  },
];
