import { createFileRoute } from "@tanstack/react-router";
import { FloatApp } from "@/components/float/console";
import { TAB_TITLE, parseMode, parseTab } from "@/lib/float/tabs";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: parseTab(search.tab),
    mode: parseMode(search.mode),
  }),
  head: ({ match }) => {
    const tab = parseTab(match.search.tab);
    const mode = parseMode(match.search.mode);
    const title = mode === "demo" ? `${TAB_TITLE[tab]} — Float demo` : `${TAB_TITLE[tab]} — Float`;
    return {
      meta: [{ title }],
    };
  },
  component: Home,
});

function Home() {
  const { tab, mode } = Route.useSearch();
  return <FloatApp tab={tab} mode={mode} />;
}
