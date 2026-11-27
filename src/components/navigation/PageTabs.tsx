import Link from "next/link";
import classes from "@/components/navigation/tabs.module.css";

export type PageTab = { key: string; label: string; href: string; count?: number };

export function PageTabs({ tabs, active, label }: { tabs: PageTab[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className={classes.tabs}>
      {tabs.map((tab) => {
        const current = tab.key === active;
        return (
          <Link key={tab.key} href={tab.href} className={classes.tab} data-active={current || undefined} aria-current={current ? "page" : undefined}>
            {tab.label}
            {tab.count !== undefined && <span className={classes.count}>{tab.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
