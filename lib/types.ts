export type DuaType = "quran" | "sunnah" | "general";

export type VerificationStatus = "unverified" | "verified" | "derived" | "weak" | "unestablished" | "not_dua" | "duplicate";

export type ImageDimensionKey = "square" | "portrait" | "story";

export interface TaxonomyReference {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface CategorySummary extends TaxonomyReference {
  icon: string | null;
  duaCount: number;
}

export interface OccasionSummary extends TaxonomyReference {
  startDate: string | null;
  endDate: string | null;
  duaCount: number;
}

export interface DuaSummary {
  id: string;
  slug: string;
  text: string;
  type: DuaType;
  source: string | null;
  sourceReference: string | null;
  verificationStatus: VerificationStatus;
  hadithGrade: string | null;
  gradingAuthority: string | null;
  editorialNotes: string | null;
  published: boolean;
  featured: boolean;
  repeatCount: number;
  categories: TaxonomyReference[];
  occasions: TaxonomyReference[];
  createdAt: string;
}

export interface DuaListResult {
  items: DuaSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BackgroundAsset {
  id: string;
  name: string;
  category: "minimal" | "nature" | "occasion";
  thumbnail: string;
  sizes: Record<ImageDimensionKey, string>;
  active: boolean;
}

export interface AzkarGroupSummary {
  slug: string;
  name: string;
  description: string;
  icon: string;
  order: number;
  entryCount: number;
  sectionCount: number;
  totalRepetitions: number;
}

export interface AzkarEntry {
  id: string;
  slug: string;
  text: string;
  repeatCount: number;
  groupSlug: string;
  sectionTitle: string;
  sectionOrder: number;
  sortOrder: number;
}

export interface AzkarSection {
  title: string;
  entries: AzkarEntry[];
}
