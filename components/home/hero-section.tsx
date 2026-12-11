import { ImageDown, Library } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="border-b border-sage-200/60 bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:gap-20 lg:px-8 lg:py-28">

        {/* Main content */}
        <div className="max-w-2xl">
          <p className="mb-8 text-sm font-semibold text-sage-700">
            مساحة هادئة للدعاء والذكر
          </p>

          <h1 className="text-balance text-4xl font-bold leading-normal tracking-tight text-charcoal-900 sm:text-5xl">
            اجعل للدعاء مكانًا في يومك.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-charcoal-600 sm:text-lg sm:leading-9">
            تصفح أدعية مرتبة حسب الموضوع والمناسبة. اقرأ بهدوء، واحفظ ما يلامس
            قلبك، أو شاركه نصًا أو صورة مع من تحب.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/duas" size="lg">
              <Library className="size-5" aria-hidden="true" />
              تصفح الأدعية
            </ButtonLink>

            <ButtonLink href="/create" variant="secondary" size="lg">
              <ImageDown className="size-5" aria-hidden="true" />
              صمّم صورة دعاء
            </ButtonLink>
          </div>
        </div>

        {/* Quranic verse */}
        <div className="border-r-2 border-sage-300 py-5 pr-7 sm:pr-9 lg:pr-10">
          <p className="mb-5 text-xs font-semibold tracking-wide text-sage-600">
            من القرآن الكريم
          </p>

          <blockquote>
            <p className="font-amiri text-3xl leading-[2.1] text-charcoal-800 sm:text-4xl">
              رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
            </p>

            <footer className="mt-6 text-sm text-charcoal-500">
              سورة البقرة — الآية ٢٠١
            </footer>
          </blockquote>
        </div>

      </div>
    </section>
  );
}
