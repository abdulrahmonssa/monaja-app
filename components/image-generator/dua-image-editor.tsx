"use client";

import { toBlob } from "html-to-image";
import Image from "next/image";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeftRight,
  Download,
  ImageDown,
  Share2,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { imageDimensions } from "@/lib/data/backgrounds";
import type { BackgroundAsset, ImageDimensionKey } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DuaImageEditorProps {
  initialText: string;
  backgrounds: BackgroundAsset[];
}

type FontKey = "naskh" | "amiri" | "cairo";
type Alignment = "right" | "center" | "left";
type BackgroundMode = "image" | "upload" | "solid" | "gradient";

const fontOptions: Array<{ id: FontKey; label: string; className: string }> = [
  { id: "naskh", label: "Noto Naskh Arabic", className: "font-naskh" },
  { id: "amiri", label: "Amiri", className: "font-amiri" },
  { id: "cairo", label: "Cairo", className: "font-sans" },
];

const backgroundModeOptions: Array<{ value: BackgroundMode; label: string; description: string }> = [
  { value: "image", label: "خلفية جاهزة", description: "استخدم أحد تصميمات WebP المتاحة" },
  { value: "upload", label: "صورة من جهازك", description: "ارفع صورة خاصة واستخدمها كخلفية" },
  { value: "solid", label: "لون واحد", description: "اختر لونًا هادئًا كخلفية كاملة" },
  { value: "gradient", label: "تدرج مخصص", description: "صمّم التدرج بلونين وزاوية من اختيارك" },
];

const textColors = ["#242321", "#fbf6ea", "#4b5d45", "#6f624f", "#6d5b8e"];
const solidColors = ["#f8f2e7", "#eee4d2", "#e8eee4", "#e9e4f0", "#173f39", "#242321"];
const gradientPresets = [
  { name: "رمل ومريمية", start: "#f7edda", end: "#b7c9ad", angle: 135, textColor: "#242321" },
  { name: "سكون أخضر", start: "#e8eee4", end: "#8fa783", angle: 145, textColor: "#242321" },
  { name: "لافندر هادئ", start: "#f2edf7", end: "#ad9cc5", angle: 135, textColor: "#242321" },
  { name: "ليل رمضاني", start: "#23554e", end: "#102e2a", angle: 150, textColor: "#fbf6ea" },
  { name: "وردة الفجر", start: "#f9ebe7", end: "#c99397", angle: 140, textColor: "#242321" },
  { name: "سماء صافية", start: "#e8f1f4", end: "#87aebe", angle: 135, textColor: "#242321" },
  { name: "نعناع ورمال", start: "#eef7ef", end: "#d7c39b", angle: 150, textColor: "#242321" },
  { name: "كهرمان هادئ", start: "#fff1cf", end: "#d9a85f", angle: 145, textColor: "#242321" },
  { name: "ليل وأفق", start: "#2e4257", end: "#111c2b", angle: 160, textColor: "#fbf6ea" },
  { name: "زيتون هادئ", start: "#f0f1df", end: "#a8ad73", angle: 135, textColor: "#242321" },
  { name: "غروب دافئ", start: "#f7dcc7", end: "#bd7e73", angle: 145, textColor: "#242321" },
  { name: "فجر بنفسجي", start: "#eceaf7", end: "#9da3ca", angle: 150, textColor: "#242321" },
];

function defaultColorForBackground(id: string) {
  return id.startsWith("ramadan") || id.startsWith("night") ? "#fbf6ea" : "#242321";
}

async function waitForImages(root: HTMLElement) {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("تعذر تحميل صورة الخلفية"));
      });
    }),
  );
}

function subscribeToBrowserOrigin() {
  return () => undefined;
}

function getBrowserOrigin() {
  return window.location.origin;
}

function getServerOrigin() {
  return "";
}

export function DuaImageEditor({ initialText, backgrounds }: DuaImageEditorProps) {
  const firstBackground = backgrounds[0];
  const [text, setText] = useState(initialText);
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>("image");
  const [backgroundId, setBackgroundId] = useState(firstBackground?.id ?? "");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState("");
  const [solidColor, setSolidColor] = useState("#f8f2e7");
  const [gradientStart, setGradientStart] = useState("#f7edda");
  const [gradientEnd, setGradientEnd] = useState("#b7c9ad");
  const [gradientAngle, setGradientAngle] = useState(135);
  const [dimension, setDimension] = useState<ImageDimensionKey>("square");
  const [font, setFont] = useState<FontKey>("naskh");
  const [fontSize, setFontSize] = useState(64);
  const [textColor, setTextColor] = useState(defaultColorForBackground(firstBackground?.id ?? ""));
  const [alignment, setAlignment] = useState<Alignment>("center");
  const [showBranding, setShowBranding] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewFrameRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(420);
  const browserLink = useSyncExternalStore(subscribeToBrowserOrigin, getBrowserOrigin, getServerOrigin);

  const selectedBackground = backgrounds.find((item) => item.id === backgroundId) ?? firstBackground;
  const selectedDimension = imageDimensions[dimension];
  const selectedFont = fontOptions.find((item) => item.id === font) ?? fontOptions[0];
  const previewText = text.trim() || "اكتب دعاءك هنا";
  const previewScale = previewWidth / selectedDimension.width;
  const previewHeight = selectedDimension.height * previewScale;
  const customBackgroundStyle = backgroundMode === "solid"
    ? { background: solidColor }
    : backgroundMode === "gradient"
      ? { background: `linear-gradient(${gradientAngle}deg, ${gradientStart}, ${gradientEnd})` }
      : undefined;

  useEffect(() => {
    const frame = previewFrameRef.current;
    if (!frame) return;

    const updateWidth = () => setPreviewWidth(frame.clientWidth);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  function handleImageUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("اختر ملف صورة صالحًا.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("حجم الصورة كبير. اختر صورة أقل من 8 ميجابايت.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(String(reader.result));
      setUploadedImageName(file.name);
      setBackgroundMode("upload");
      setError(null);
    };
    reader.onerror = () => setError("تعذر قراءة الصورة من الجهاز.");
    reader.readAsDataURL(file);
  }

  function selectBackground(background: BackgroundAsset) {
    setBackgroundId(background.id);
    setTextColor(defaultColorForBackground(background.id));
  }

  function applyGradientPreset(preset: (typeof gradientPresets)[number]) {
    setGradientStart(preset.start);
    setGradientEnd(preset.end);
    setGradientAngle(preset.angle);
    setTextColor(preset.textColor);
  }

  function imageFileName() {
    return `doaa-${dimension}-${selectedDimension.width}x${selectedDimension.height}.png`;
  }

  async function renderImageBlob() {
    const node = previewRef.current;
    if (!node || !text.trim()) return null;

    await document.fonts.ready;
    await waitForImages(node);
    return toBlob(node, {
      width: selectedDimension.width,
      height: selectedDimension.height,
      pixelRatio: 1,
      cacheBust: true,
      style: { transform: "none" },
    });
  }

  function saveBlob(blob: Blob) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = imageFileName();
    link.href = objectUrl;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  }

  async function downloadImage() {
    if (!text.trim()) return;

    setIsExporting(true);
    setError(null);
    setNotice(null);

    try {
      const blob = await renderImageBlob();
      if (!blob) throw new Error("Image blob was not created");
      saveBlob(blob);
    } catch (exportError) {
      console.error(exportError);
      setError("لم نتمكن من تجهيز الصورة. انتظر لحظة ثم حاول مرة أخرى.");
    } finally {
      setIsExporting(false);
    }
  }

  async function shareImage() {
    if (!text.trim()) return;

    setIsSharing(true);
    setError(null);
    setNotice(null);

    try {
      const blob = await renderImageBlob();
      if (!blob) throw new Error("Image blob was not created");
      const file = new File([blob], imageFileName(), { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "دعاء" });
      } else {
        saveBlob(blob);
        setNotice("المشاركة المباشرة غير متاحة هنا، فتم تنزيل الصورة بدلًا من ذلك.");
      }
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      console.error(shareError);
      setError("تعذرت مشاركة الصورة الآن. يمكنك تنزيلها ومشاركتها يدويًا.");
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      <Card className="min-w-0 space-y-6">
        <div className="space-y-2">
          <label htmlFor="custom-dua" className="font-bold text-charcoal-900">نص الدعاء</label>
          <textarea
            id="custom-dua"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={7}
            maxLength={700}
            placeholder="اكتب دعاءك هنا…"
            className="w-full rounded-3xl border border-sage-200 bg-cream-50 px-4 py-3 font-naskh text-xl leading-9 placeholder:text-charcoal-600/55"
          />
        </div>

        <div className="space-y-3">
          <label htmlFor="background-mode" className="font-bold text-charcoal-900">نوع الخلفية</label>
          <Select
            id="background-mode"
            ariaLabel="اختيار نوع الخلفية"
            value={backgroundMode}
            onValueChange={(value) => setBackgroundMode(value as BackgroundMode)}
            options={backgroundModeOptions}
            buttonClassName="rounded-2xl"
          />
        </div>

        {backgroundMode === "image" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-charcoal-900">الخلفية الجاهزة</p>
              <p className="text-xs font-semibold text-charcoal-600">اسحب أفقيًا لعرض كل الخلفيات</p>
            </div>
            {backgrounds.length ? (
              <div className="snap-x overflow-x-auto pb-2" role="group" aria-label="قائمة الخلفيات الجاهزة">
                <div className="flex w-max gap-3">
                  {backgrounds.map((background) => (
                    <button
                      key={background.id}
                      type="button"
                      onClick={() => selectBackground(background)}
                      className={cn(
                        "w-28 shrink-0 snap-start overflow-hidden rounded-2xl border-2 text-right transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-32",
                        background.id === backgroundId ? "border-sage-600" : "border-transparent opacity-80 hover:opacity-100",
                      )}
                      aria-pressed={background.id === backgroundId}
                    >
                      <Image src={background.thumbnail} alt="" width={160} height={160} className="aspect-square w-full object-cover" />
                      <span className="block truncate bg-white/90 px-2 py-1.5 text-xs font-semibold text-charcoal-800">{background.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="rounded-2xl bg-cream-100 px-4 py-3 text-sm text-charcoal-600">لا توجد خلفيات جاهزة حاليًا. يمكنك استخدام لون أو تدرج بدلًا منها.</p>
            )}
          </div>
        ) : null}


        {backgroundMode === "upload" ? (
          <div className="space-y-3 rounded-3xl bg-cream-100/70 p-4">
            <label htmlFor="upload-background" className="font-bold text-charcoal-900">صورة من جهازك</label>
            <input
              id="upload-background"
              type="file"
              accept="image/*"
              onChange={(event) => handleImageUpload(event.target.files?.[0])}
              className="w-full rounded-2xl border border-dashed border-sage-300 bg-white/70 px-4 py-3 text-sm text-charcoal-700 file:ml-4 file:rounded-full file:border-0 file:bg-sage-600 file:px-4 file:py-2 file:font-semibold file:text-cream-50"
            />
            {uploadedImage ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-2 text-sm text-charcoal-700">
                <span className="truncate">{uploadedImageName}</span>
                <button type="button" onClick={() => { setUploadedImage(null); setUploadedImageName(""); setBackgroundMode("image"); }} className="font-semibold text-sage-700 hover:text-sage-800">
                  إزالة
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {backgroundMode === "solid" ? (
          <div className="space-y-3 rounded-3xl bg-cream-100/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold text-charcoal-900">لون الخلفية</p>
              <input
                type="color"
                value={solidColor}
                onChange={(event) => setSolidColor(event.target.value)}
                className="h-10 w-14 rounded-xl border border-sage-200 bg-transparent"
                aria-label="اختيار لون الخلفية"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {solidColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSolidColor(color)}
                  className={cn("size-9 rounded-full border-2", solidColor === color ? "border-sage-700" : "border-white shadow-sm")}
                  style={{ backgroundColor: color }}
                  aria-label={`اختيار لون الخلفية ${color}`}
                  aria-pressed={solidColor === color}
                />
              ))}
            </div>
          </div>
        ) : null}

        {backgroundMode === "gradient" ? (
          <div className="space-y-4 rounded-3xl bg-cream-100/70 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-2 text-sm font-semibold text-charcoal-800">
                بداية التدرج
                <input type="color" value={gradientStart} onChange={(event) => setGradientStart(event.target.value)} className="h-9 w-12 rounded-lg border border-sage-200 bg-transparent" />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-2 text-sm font-semibold text-charcoal-800">
                نهاية التدرج
                <input type="color" value={gradientEnd} onChange={(event) => setGradientEnd(event.target.value)} className="h-9 w-12 rounded-lg border border-sage-200 bg-transparent" />
              </label>
            </div>

            <div className="space-y-2">
              <label htmlFor="gradient-angle" className="font-bold text-charcoal-900">زاوية التدرج: {gradientAngle}°</label>
              <input id="gradient-angle" type="range" min="0" max="360" value={gradientAngle} onChange={(event) => setGradientAngle(Number(event.target.value))} className="w-full accent-sage-600" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-charcoal-900">تدرجات مقترحة</p>
                  <p className="mt-0.5 text-xs font-semibold text-charcoal-600">اسحب أفقيًا لعرض كل التدرجات</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGradientStart(gradientEnd);
                    setGradientEnd(gradientStart);
                  }}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-sage-700 transition hover:bg-sage-100"
                >
                  <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                  عكس اللونين
                </button>
              </div>
              <div className="snap-x overflow-x-auto pb-2" role="group" aria-label="قائمة التدرجات المقترحة">
                <div className="flex w-max gap-2">
                  {gradientPresets.map((preset) => {
                    const isSelected = gradientStart === preset.start && gradientEnd === preset.end && gradientAngle === preset.angle;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => applyGradientPreset(preset)}
                        className={cn(
                          "w-32 shrink-0 snap-start overflow-hidden rounded-2xl border text-right shadow-sm transition hover:-translate-y-0.5",
                          isSelected ? "border-sage-600" : "border-white/80",
                        )}
                        aria-pressed={isSelected}
                      >
                        <span className="block h-16" style={{ background: `linear-gradient(${preset.angle}deg, ${preset.start}, ${preset.end})` }} />
                        <span className="block truncate bg-white/90 px-2 py-1.5 text-xs font-semibold text-charcoal-800">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="dimension" className="font-bold text-charcoal-900">المقاس</label>
            <Select
              id="dimension"
              ariaLabel="اختيار مقاس الصورة"
              value={dimension}
              onValueChange={(value) => setDimension(value as ImageDimensionKey)}
              options={Object.entries(imageDimensions).map(([key, item]) => ({
                value: key,
                label: item.label,
                description: `${item.width}×${item.height}`,
              }))}
              buttonClassName="rounded-2xl"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="font" className="font-bold text-charcoal-900">الخط</label>
            <Select
              id="font"
              ariaLabel="اختيار خط النص"
              value={font}
              onValueChange={(value) => setFont(value as FontKey)}
              options={fontOptions.map((item) => ({ value: item.id, label: item.label }))}
              buttonClassName="rounded-2xl"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="font-size" className="font-bold text-charcoal-900">حجم الخط: {fontSize}</label>
            <input
              id="font-size"
              type="range"
              min="32"
              max="120"
              value={fontSize}
              onChange={(event) => setFontSize(Number(event.target.value))}
              className="w-full accent-sage-600"
            />
          </div>

          <div className="space-y-2">
            <span className="font-bold text-charcoal-900">المحاذاة</span>
            <div className="flex gap-2">
              {([
                ["right", AlignRight, "يمين"],
                ["center", AlignCenter, "وسط"],
                ["left", AlignLeft, "يسار"],
              ] as const).map(([value, Icon, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAlignment(value)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1 rounded-2xl border px-3 py-2 transition",
                    alignment === value ? "border-sage-600 bg-sage-100 text-sage-700" : "border-sage-200 hover:bg-cream-100",
                  )}
                  aria-pressed={alignment === value}
                >
                  <Icon className="size-4" aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-charcoal-900">لون النص</span>
            {textColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setTextColor(color)}
                className={cn("size-8 rounded-full border-2", textColor === color ? "border-sage-700" : "border-white shadow")}
                style={{ backgroundColor: color }}
                aria-label={`اختيار لون النص ${color}`}
                aria-pressed={textColor === color}
              />
            ))}
            <input
              type="color"
              value={textColor}
              onChange={(event) => setTextColor(event.target.value)}
              className="h-9 w-12 rounded-lg border border-sage-200 bg-transparent"
              aria-label="اختيار لون نص مخصص"
            />
          </div>

          <label className="flex items-center gap-2 font-semibold text-charcoal-800">
            <input
              type="checkbox"
              checked={showBranding}
              onChange={(event) => setShowBranding(event.target.checked)}
              className="size-4 accent-sage-600"
            />
            إظهار رابط الصفحة
          </label>
        </div>
      </Card>

      <div className="lg:sticky lg:top-24">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-charcoal-700">
          <ImageDown className="size-4 text-sage-700" aria-hidden="true" />
          معاينة مباشرة — {selectedDimension.label} {selectedDimension.width}×{selectedDimension.height}
        </div>

        <div className="mx-auto w-full max-w-[620px] overflow-hidden rounded-[1.7rem] border border-sage-200 bg-white/60 p-3 shadow-soft">
          <div ref={previewFrameRef} className="relative w-full overflow-hidden" style={{ height: `${previewHeight}px` }}>
            <div
              ref={previewRef}
              dir="rtl"
              className="absolute left-0 top-0 overflow-hidden bg-cream-100"
              style={{
                width: `${selectedDimension.width}px`,
                height: `${selectedDimension.height}px`,
                transform: `scale(${previewScale})`,
                transformOrigin: "top left",
              }}
            >
              {backgroundMode === "upload" && uploadedImage ? (
                // oxlint-disable-next-line nextjs/no-img-element
                <img src={uploadedImage} alt="" className="absolute inset-0 size-full object-cover" />
              ) : null}
              {backgroundMode === "image" && selectedBackground ? (
                <Image
                  src={selectedBackground.sizes[dimension]}
                  alt=""
                  fill
                  unoptimized
                  sizes="620px"
                  className="object-cover"
                />
              ) : null}
              {customBackgroundStyle ? <div className="absolute inset-0" style={customBackgroundStyle} /> : null}

              <div className="absolute inset-0 flex items-center justify-center" style={{ padding: "9%" }}>
                <p
                  className={cn("max-h-full max-w-full overflow-hidden whitespace-pre-line break-words", selectedFont.className)}
                  style={{
                    color: textColor,
                    fontSize: `${fontSize}px`,
                    lineHeight: 1.85,
                    textAlign: alignment,
                    textWrap: "balance",
                  }}
                >
                  {previewText}
                </p>
              </div>

              {showBranding ? (
                <div
                  className="absolute inset-x-0 bottom-[4%] text-center font-bold tracking-wide"
                  style={{ color: textColor, direction: "ltr", fontSize: "28px", opacity: 0.72 }}
                >
                  {browserLink || "دعاء"}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 w-full max-w-[620px] space-y-3">
          <div className="flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={downloadImage} disabled={!text.trim() || isExporting || isSharing} size="lg">
              <Download className="size-5" aria-hidden="true" />
              {isExporting ? "جاري تجهيز الصورة…" : "تنزيل PNG"}
            </Button>
            <Button type="button" variant="outline" onClick={shareImage} disabled={!text.trim() || isExporting || isSharing} size="lg">
              <Share2 className="size-5" aria-hidden="true" />
              {isSharing ? "جاري تجهيز المشاركة…" : "مشاركة الصورة"}
            </Button>
          </div>
          {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700">{error}</p> : null}
          {notice ? <p className="rounded-2xl bg-sage-100 px-4 py-3 text-center text-sm font-semibold text-sage-700">{notice}</p> : null}
        </div>
      </div>
    </div>
  );
}
