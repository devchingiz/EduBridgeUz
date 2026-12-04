import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  FileText,
  Globe2,
  GraduationCap,
  LibraryBig,
  NotebookPen,
  Search,
  Sparkles,
} from "lucide-react";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireWorkspace } from "@/lib/auth/dal";
import { listStudyNotes } from "@/lib/catalog/notes";
import { listDocuments } from "@/lib/workspace/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Resources",
  robots: { index: false, follow: false },
};

type ResourceCategory =
  "All" | "SAT" | "IELTS" | "Applications" | "Scholarships" | "Study abroad";

type Resource = {
  title: string;
  description: string;
  category: Exclude<ResourceCategory, "All">;
  kind: "Official guide" | "Official resource" | "Official tool";
  href: string;
  source: string;
};

const CATEGORIES: ResourceCategory[] = [
  "All",
  "SAT",
  "IELTS",
  "Applications",
  "Scholarships",
  "Study abroad",
];

// Real, public official resources only. Do not add invented downloads or deadlines.
const RESOURCES: Resource[] = [
  {
    title: "SAT Suite — Official Student Resources",
    description:
      "College Board's official SAT overview, test format, practice information, and registration guidance.",
    category: "SAT",
    kind: "Official resource",
    href: "https://satsuite.collegeboard.org/sat",
    source: "College Board",
  },
  {
    title: "Official Digital SAT Practice on Khan Academy",
    description:
      "Free official SAT practice in partnership with College Board, including skill practice and test familiarity.",
    category: "SAT",
    kind: "Official tool",
    href: "https://www.khanacademy.org/digital-sat",
    source: "Khan Academy / College Board",
  },
  {
    title: "IELTS — Prepare for Your Test",
    description:
      "Official IELTS preparation materials, test format explanations, and sample questions from IELTS owners.",
    category: "IELTS",
    kind: "Official resource",
    href: "https://ielts.org/take-a-test/preparation-resources",
    source: "IELTS.org",
  },
  {
    title: "British Council IELTS Preparation",
    description:
      "Free practice, webinars, and preparation guidance from the British Council for IELTS candidates.",
    category: "IELTS",
    kind: "Official guide",
    href: "https://takeielts.britishcouncil.org/take-ielts/prepare",
    source: "British Council",
  },
  {
    title: "Common App — First-Year Application Guide",
    description:
      "Official guidance for understanding Common App sections, requirements, and application planning.",
    category: "Applications",
    kind: "Official guide",
    href: "https://www.commonapp.org/apply/first-year-students",
    source: "Common App",
  },
  {
    title: "UCAS Undergraduate Application",
    description:
      "Official UCAS guide for applying to undergraduate courses in the UK, including timelines and key steps.",
    category: "Applications",
    kind: "Official guide",
    href: "https://www.ucas.com/applying/applying-to-university",
    source: "UCAS",
  },
  {
    title: "EducationUSA — Find Financial Aid",
    description:
      "Official U.S. Department of State network guidance on finding and evaluating scholarship opportunities.",
    category: "Scholarships",
    kind: "Official guide",
    href: "https://educationusa.state.gov/find-financial-aid",
    source: "EducationUSA",
  },
  {
    title: "DAAD Scholarship Database",
    description:
      "Official DAAD database for international scholarships and funding opportunities in Germany.",
    category: "Scholarships",
    kind: "Official tool",
    href: "https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/",
    source: "DAAD",
  },
  {
    title: "Study UK — Plan Your Studies",
    description:
      "Official British Council resource for planning study in the UK, including courses, costs, and visas.",
    category: "Study abroad",
    kind: "Official guide",
    href: "https://study-uk.britishcouncil.org/",
    source: "British Council",
  },
  {
    title: "Campus France — Studying in France",
    description:
      "Official guidance for international students planning studies in France, including programs and procedures.",
    category: "Study abroad",
    kind: "Official guide",
    href: "https://www.campusfrance.org/en",
    source: "Campus France",
  },
];

function matchesCategory(category: ResourceCategory, resource: Resource) {
  return category === "All" || resource.category === category;
}

function matchesQuery(query: string, resource: Resource) {
  if (!query) return true;
  const haystack =
    `${resource.title} ${resource.description} ${resource.category} ${resource.source}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const session = await requireWorkspace();
  const [{ q = "", category = "All" }, notes, documents] = await Promise.all([
    searchParams,
    listStudyNotes(session.user.id),
    listDocuments(session.user.id),
  ]);

  const activeCategory = CATEGORIES.includes(category as ResourceCategory)
    ? (category as ResourceCategory)
    : "All";
  const query = q.trim().slice(0, 80);

  const filtered = RESOURCES.filter(
    (resource) =>
      matchesCategory(activeCategory, resource) &&
      matchesQuery(query, resource),
  );

  const recentNotes = notes.slice(0, 4);
  const recentDocuments = documents.slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resources"
        title="Educational resource center"
        description="Official preparation guides, application resources, and your own workspace materials — organized for your study abroad journey."
        icon={LibraryBig}
        meta={
          <div className="flex flex-wrap gap-2">
            <Badge variant="brand">{RESOURCES.length} official resources</Badge>
            <Badge variant="outline">{notes.length} study notes</Badge>
            <Badge variant="outline">{documents.length} documents</Badge>
          </div>
        }
      />

      <Card className="surface-card overflow-hidden">
        <CardContent className="p-4 sm:p-5">
          <form
            className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]"
            role="search"
          >
            <label className="relative block">
              <span className="sr-only">Search resources</span>
              <Search
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
              />
              <Input
                name="q"
                defaultValue={query}
                placeholder="Search SAT, IELTS, applications, scholarships…"
                className="h-11 rounded-xl pl-10"
                maxLength={80}
              />
            </label>
            <label className="block">
              <span className="sr-only">Category</span>
              <select
                name="category"
                defaultValue={activeCategory}
                className="border-input bg-background focus:border-primary/35 focus:ring-primary/10 h-11 w-full rounded-xl border px-3 text-sm shadow-sm transition outline-none focus:ring-2"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All categories" : item}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-2">
              <Button type="submit" className="h-11 flex-1 md:flex-none">
                Search
              </Button>
              {query || activeCategory !== "All" ? (
                <Button asChild variant="outline" className="h-11">
                  <Link href="/dashboard/resources">Clear</Link>
                </Button>
              ) : null}
            </div>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((item) => {
              const active = item === activeCategory;
              return (
                <Link
                  key={item}
                  href={{
                    pathname: "/dashboard/resources",
                    query: {
                      ...(query ? { q: query } : {}),
                      ...(item !== "All" ? { category: item } : {}),
                    },
                  }}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "border-primary/20 bg-accent text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/20 hover:text-foreground"
                  }`}
                >
                  {item}
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-primary/80 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
              Official resources
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em]">
              Trusted preparation and planning guides
            </h2>
          </div>
          <p className="text-muted-foreground text-[12px]">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No resources match your search"
            description="Try a different keyword or category. You can also clear filters to browse all official resources."
            action={
              <Button asChild variant="outline">
                <Link href="/dashboard/resources">Clear filters</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((resource) => (
              <article
                key={resource.href}
                className="surface-card surface-card-hover group flex h-full flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="border-primary/15 bg-accent text-primary grid size-10 place-items-center rounded-xl border">
                    {resource.category === "SAT" ||
                    resource.category === "IELTS" ? (
                      <BookOpen aria-hidden="true" className="size-4" />
                    ) : resource.category === "Scholarships" ? (
                      <Sparkles aria-hidden="true" className="size-4" />
                    ) : resource.category === "Study abroad" ? (
                      <Globe2 aria-hidden="true" className="size-4" />
                    ) : (
                      <GraduationCap aria-hidden="true" className="size-4" />
                    )}
                  </span>
                  <Badge variant="muted" className="font-normal">
                    {resource.category}
                  </Badge>
                </div>
                <p className="text-primary mt-4 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                  {resource.kind}
                </p>
                <h3 className="mt-2 text-[15px] font-semibold tracking-[-0.02em] text-balance">
                  {resource.title}
                </h3>
                <p className="text-muted-foreground mt-2 flex-1 text-[12.5px] leading-6">
                  {resource.description}
                </p>
                <div className="border-border/70 mt-4 flex items-center justify-between gap-3 border-t pt-4">
                  <p className="text-muted-foreground truncate text-[11px]">
                    Source: {resource.source}
                  </p>
                  <a
                    href={resource.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold hover:underline"
                  >
                    Read more
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="surface-card overflow-hidden">
          <div className="border-border/70 flex items-center justify-between gap-3 border-b px-5 py-4">
            <div>
              <p className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
                Your workspace
              </p>
              <h2 className="mt-1 text-sm font-semibold">Recent study notes</h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/notes">Open notes</Link>
            </Button>
          </div>
          <CardContent className="p-4">
            {recentNotes.length === 0 ? (
              <div className="border-border/80 rounded-xl border border-dashed px-4 py-8 text-center">
                <NotebookPen
                  aria-hidden="true"
                  className="text-muted-foreground/45 mx-auto size-5"
                />
                <p className="text-muted-foreground mt-2 text-[12.5px]">
                  No study notes yet. Create notes to keep research and
                  application ideas in one place.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {recentNotes.map((note) => (
                  <li key={note.id}>
                    <Link
                      href="/dashboard/notes"
                      className="hover:border-primary/20 hover:bg-muted/30 flex items-start gap-3 rounded-xl border border-transparent px-3 py-3 transition-colors"
                    >
                      <span className="bg-accent text-primary mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg">
                        <NotebookPen aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">
                          {note.title}
                        </p>
                        <p className="text-muted-foreground mt-0.5 line-clamp-2 text-[11.5px] leading-5">
                          {note.body}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="surface-card overflow-hidden">
          <div className="border-border/70 flex items-center justify-between gap-3 border-b px-5 py-4">
            <div>
              <p className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
                Your workspace
              </p>
              <h2 className="mt-1 text-sm font-semibold">Recent documents</h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/documents">Open documents</Link>
            </Button>
          </div>
          <CardContent className="p-4">
            {recentDocuments.length === 0 ? (
              <div className="border-border/80 rounded-xl border border-dashed px-4 py-8 text-center">
                <FileText
                  aria-hidden="true"
                  className="text-muted-foreground/45 mx-auto size-5"
                />
                <p className="text-muted-foreground mt-2 text-[12.5px]">
                  No documents uploaded yet. Upload transcripts, essays, and
                  supporting files in Documents.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {recentDocuments.map((doc) => (
                  <li key={doc.id}>
                    <Link
                      href="/dashboard/documents"
                      className="hover:border-primary/20 hover:bg-muted/30 flex items-start gap-3 rounded-xl border border-transparent px-3 py-3 transition-colors"
                    >
                      <span className="bg-accent text-primary mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg">
                        <FileText aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">
                          {doc.name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-[11.5px]">
                          {doc.category.replaceAll("_", " ")} ·{" "}
                          {(doc.sizeBytes / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
