import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { GRAMMAR_PATH, grammarPagePath } from "@/lib/grammar";
import { isGrammarIndexable, listGrammarPages } from "@/lib/grammar-pages";
import { pageMetadata } from "@/lib/site";
import "./grammar.css";

export async function generateMetadata(): Promise<Metadata> {
  const lessons = await listGrammarPages();
  return {
    ...pageMetadata({
      title: "Japanese grammar in conversation",
      description: "Explore Japanese grammar in everyday dialogues with explanations, forms, and examples you can listen to.",
      path: GRAMMAR_PATH,
    }),
    robots: { index: lessons.some(isGrammarIndexable), follow: true },
  };
}

export default async function GrammarIndexPage() {
  const lessons = await listGrammarPages();
  return (
    <>
      <SiteHeader />
      <main className="grammar-page">
        <nav className="grammar-breadcrumb" aria-label="Breadcrumb"><Link href="/">Shizen</Link></nav>
        <header className="grammar-head">
          <h1>Japanese grammar in conversation</h1>
          <p className="lede">Learn common forms and hear how they work in everyday Japanese.</p>
        </header>
        <ul className="grammar-index-list">
          {lessons.map((lesson) => (
            <li key={lesson.slug}>
              <Link href={grammarPagePath(lesson.slug)}>
                <span className="grammar-index-pattern" lang="ja">{lesson.pattern}</span>
                <span><strong>{lesson.title}</strong><span className="grammar-index-description">{lesson.description}</span></span>
                <span className="grammar-index-arrow" aria-hidden="true">›</span>
              </Link>
            </li>
          ))}
        </ul>
        <p><Link href="/scenes" className="grammar-all-scenes">Browse all free scenes</Link></p>
      </main>
      <SiteFooter />
    </>
  );
}
