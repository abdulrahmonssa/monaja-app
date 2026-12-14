import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AzkarGroupExperience } from "@/components/azkar/azkar-group-experience";
import { PageHeader } from "@/components/ui/page-header";
import { azkarGroups, getAzkarGroup, getAzkarSections } from "@/lib/import/azkar";

export const dynamicParams = false;

interface AzkarGroupPageProps {
  params: Promise<{ group: string }>;
}

export function generateStaticParams() {
  return azkarGroups.map((group) => ({ group: group.slug }));
}

export async function generateMetadata({ params }: AzkarGroupPageProps): Promise<Metadata> {
  const { group: slug } = await params;
  const group = getAzkarGroup(slug);

  if (!group) {
    return { title: "قسم أذكار غير موجود" };
  }

  return {
    title: group.name,
    description: `${group.description} يحتوي هذا القسم على ${group.entryCount} ذكرًا موزعة على ${group.sectionCount} بابًا.`,
    alternates: { canonical: `/azkar/${group.slug}` },
  };
}

export default async function AzkarGroupPage({ params }: AzkarGroupPageProps) {
  const { group: slug } = await params;
  const group = getAzkarGroup(slug);

  if (!group) notFound();

  const sections = getAzkarSections(group.slug);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <Link href="/azkar" className="mt-8 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-sage-700 transition hover:bg-sage-100 focus-visible:outline-2 focus-visible:outline-offset-2">
        <ArrowRight className="size-4" aria-hidden="true" />
        كل الأذكار
      </Link>
      <PageHeader
        eyebrow="الأذكار"
        title={group.name}
        description={`${group.description} يحتوي هذا القسم على ${group.entryCount} ذكرًا في ${group.sectionCount} بابًا، مع عداد لكل تكرار.`}
      />
      <AzkarGroupExperience group={group} sections={sections} />
    </div>
  );
}
