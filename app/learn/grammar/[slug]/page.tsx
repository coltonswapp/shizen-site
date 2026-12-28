import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/cta";
import { GrammarExamples } from "@/components/grammar/examples";
import { LearningArticleJsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { GRAMMAR_PATH, grammarPagePath } from "@/lib/grammar";
import { MIN_GRAMMAR_EXAMPLES, isGrammarIndexable, listGrammarPages } from "@/lib/grammar-pages";
import { SITE_URL, pageMetadata } from "@/lib/site";
import "../grammar.css";

// Finish the page before answering, so an unknown slug gets a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return (await listGrammarPages()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/grammar/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lesson = (await listGrammarPages()).find((page) => page.slug === slug);
  if (!lesson) return {};
  return {
    ...pageMetadata({ title: lesson.title, description: lesson.description, path: grammarPagePath(slug), openGraphType: "article" }),
    robots: { index: isGrammarIndexable(lesson), follow: true },
  };
}

export default async function Page({ params }: PageProps<"/learn/grammar/[slug]">) {
  const { slug } = await params;
  const lessons = await listGrammarPages();
  const lesson = lessons.find((page) => page.slug === slug);
  if (!lesson) notFound();

  const url = `${SITE_URL}${grammarPagePath(slug)}`;

  return (
    <>
      <SiteHeader />
      <main className="grammar-page">
        {isGrammarIndexable(lesson) && (
          <LearningArticleJsonLd headline={lesson.title} description={lesson.description} url={url}
            breadcrumbs={[{ name: "Japanese grammar", item: `${SITE_URL}${GRAMMAR_PATH}` }]} />
        )}
        <nav className="grammar-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Shizen</Link><span aria-hidden="true"> / </span><Link href={GRAMMAR_PATH}>Japanese grammar</Link>
        </nav>
        <article>
          <header className="grammar-head">
            <h1>{lesson.title}</h1>
            <p className="lede">{lesson.description}</p>
          </header>

          <section className="grammar-section" aria-labelledby="explanation-title">
            <h2 id="explanation-title">How it works</h2>
            {lesson.explanation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <section className="grammar-section" aria-labelledby="forms-title">
            <h2 id="forms-title">Forms and usage</h2>
            <table className="lesson-forms" aria-labelledby="forms-title">
              <thead><tr><th scope="col">Use</th><th scope="col">Form</th><th scope="col">Meaning</th></tr></thead>
              <tbody>
                {lesson.forms.map((form) => (
                  <tr key={form.label}><th scope="row">{form.label}</th><td>{form.form}</td><td>{form.meaning}</td></tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="grammar-section" aria-labelledby="examples-title">
            <h2 id="examples-title">Listen in context</h2>
            {lesson.examples.length > 0 ? (
              <GrammarExamples key={slug} grammarSlug={slug} examples={lesson.examples} />
            ) : (
              <p>Audio examples will appear here as matching scenes become available. In the meantime, listen to the <Link href="/scenes">free scenes</Link>.</p>
            )}
            {lesson.examples.length > 0 && lesson.examples.length < MIN_GRAMMAR_EXAMPLES && (
              <p className="grammar-note">More examples will appear as additional free scenes are published.</p>
            )}
          </section>

          <section className="grammar-section grammar-related" aria-labelledby="related-title">
            <h2 id="related-title">Related grammar</h2>
            <ul>
              {lessons.filter((item) => item.slug !== slug).map((item) => (
                <li key={item.slug}><Link href={grammarPagePath(item.slug)}>{item.title}</Link></li>
              ))}
            </ul>
            <Link className="grammar-all-scenes" href="/scenes">Browse all free scenes</Link>
          </section>

          <div className="grammar-cta">
            <Cta placement="grammar_end" variant="line">Practice with more everyday conversations in Shizen.</Cta>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
