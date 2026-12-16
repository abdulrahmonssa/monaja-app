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
  {
    id: "sand-01",
    name: "رمل صافٍ",
    category: "minimal",
    thumbnail: "/backgrounds/sand/thumbnail.webp",
    sizes: {
      square: "/backgrounds/sand/square.webp",
      portrait: "/backgrounds/sand/portrait.webp",
      story: "/backgrounds/sand/story.webp",
    },
    active: true,
  },
  {
    id: "olive-01",
    name: "زيتوني هادئ",
    category: "nature",
    thumbnail: "/backgrounds/olive/thumbnail.webp",
    sizes: {
      square: "/backgrounds/olive/square.webp",
      portrait: "/backgrounds/olive/portrait.webp",
      story: "/backgrounds/olive/story.webp",
    },
    active: true,
  },
  {
    id: "rose-01",
    name: "وردة هادئة",
    category: "minimal",
    thumbnail: "/backgrounds/rose/thumbnail.webp",
    sizes: {
      square: "/backgrounds/rose/square.webp",
      portrait: "/backgrounds/rose/portrait.webp",
      story: "/backgrounds/rose/story.webp",
    },
    active: true,
  },
  {
    id: "sky-01",
    name: "سماء صافية",
    category: "nature",
    thumbnail: "/backgrounds/sky/thumbnail.webp",
    sizes: {
      square: "/backgrounds/sky/square.webp",
      portrait: "/backgrounds/sky/portrait.webp",
      story: "/backgrounds/sky/story.webp",
    },
    active: true,
  },
  {
    id: "mint-01",
    name: "نعناعي",
    category: "nature",
    thumbnail: "/backgrounds/mint/thumbnail.webp",
    sizes: {
      square: "/backgrounds/mint/square.webp",
      portrait: "/backgrounds/mint/portrait.webp",
      story: "/backgrounds/mint/story.webp",
    },
    active: true,
  },
  {
    id: "amber-01",
    name: "كهرمان دافئ",
    category: "occasion",
    thumbnail: "/backgrounds/amber/thumbnail.webp",
    sizes: {
      square: "/backgrounds/amber/square.webp",
      portrait: "/backgrounds/amber/portrait.webp",
      story: "/backgrounds/amber/story.webp",
    },
    active: true,
  },
  {
    id: "dawn-01",
    name: "فجر هادئ",
    category: "occasion",
    thumbnail: "/backgrounds/dawn/thumbnail.webp",
    sizes: {
      square: "/backgrounds/dawn/square.webp",
      portrait: "/backgrounds/dawn/portrait.webp",
      story: "/backgrounds/dawn/story.webp",
    },
    active: true,
  },
  {
    id: "night-01",
    name: "ليل عميق",
    category: "occasion",
    thumbnail: "/backgrounds/night/thumbnail.webp",
    sizes: {
      square: "/backgrounds/night/square.webp",
      portrait: "/backgrounds/night/portrait.webp",
      story: "/backgrounds/night/story.webp",
    },
    active: true,
  },
];
