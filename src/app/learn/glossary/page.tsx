import Link from "next/link";
import { GLOSSARY, type GlossaryTerm } from "@/content/glossary";

export const metadata = { title: "Glossary — WallStreet" };

const CATEGORIES: GlossaryTerm["category"][] = ["Investing Basics", "Fundamental", "Technical", "Mutual Funds"];

export default function GlossaryPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-slate-500 dark:text-slate-400">
          <Link href="/learn" className="hover:underline">
            Learn
          </Link>{" "}
          / Glossary
        </div>
        <h1 className="mt-1 text-2xl font-bold">Glossary</h1>
      </div>

      {CATEGORIES.map((cat) => (
        <section key={cat}>
          <h2 className="text-lg font-semibold">{cat}</h2>
          <dl className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {GLOSSARY.filter((g) => g.category === cat).map((g) => (
              <div key={g.term} className="p-4">
                <dt className="font-medium">{g.term}</dt>
                <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">{g.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
