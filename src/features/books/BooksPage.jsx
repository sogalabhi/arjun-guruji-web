import { useState } from "react";
import Page from "../../layout/Page";
import { useAsync } from "../../hooks/useAsync";
import { bookKind, getBooks } from "../../data/books";
import ImageTile, { TileGrid, TileGridSkeleton } from "../../components/ui/ImageTile";
import SearchBox from "../../components/ui/SearchBox";
import { searchTitles } from "../../data/search";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { bookPath } from "./paths";
import { useLang } from "../../i18n/lang";

export default function BooksPage() {
  const { t } = useLang();
  const { data, error, reload } = useAsync(getBooks, []);
  const [query, setQuery] = useState("");
  const books = searchTitles(data ?? [], query);

  return (
    <Page title={t("nav.books")} variant="gradient">
      <div className="mb-4">
        <SearchBox value={query} onChange={setQuery} placeholder={t("books.search")} />
      </div>
      {error ? (
        <ErrorState onRetry={reload} />
      ) : !data ? (
        <TileGridSkeleton />
      ) : books.length === 0 ? (
        <EmptyState title={t("books.none")} message={query ? t("common.tryDifferentWord") : undefined} />
      ) : (
        <TileGrid>
          {books.map((b) => (
            <ImageTile key={b.id} to={bookPath(b.id)} imageUrl={b.imageUrl} title={b.title} badge={bookKind(b) === "pdf" ? t("books.pdf") : null} />
          ))}
        </TileGrid>
      )}
    </Page>
  );
}
