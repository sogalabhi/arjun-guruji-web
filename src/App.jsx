import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useSearchParams } from "react-router-dom";
import { ReaderSettingsProvider } from "./reader/settings";
import AudioProvider from "./audio/AudioProvider";
import MiniPlayer from "./features/audio/MiniPlayer";
import ProgressSaver from "./features/audiobook/ProgressSaver";
import HomePage from "./features/home/HomePage";
import { PanchangPreferencesProvider } from "./features/panchang/preferences";
import ConsentBanner, { PageViewTracker } from "./usage/ConsentBanner";
import { useLang } from "./i18n/lang";

// New screens load on demand so the first page stays small.
const BooksPage = lazy(() => import("./features/books/BooksPage"));
const BookPage = lazy(() => import("./features/books/BookPage"));
const ChapterPage = lazy(() => import("./features/books/ChapterPage"));
const AstottaraListPage = lazy(() => import("./features/astottara/AstottaraPages").then((m) => ({ default: m.AstottaraListPage })));
const AstottaraReaderPage = lazy(() => import("./features/astottara/AstottaraPages").then((m) => ({ default: m.AstottaraReaderPage })));
const LyricsCategoriesPage = lazy(() => import("./features/lyrics/LyricsPages").then((m) => ({ default: m.LyricsCategoriesPage })));
const LyricsCategoryPage = lazy(() => import("./features/lyrics/LyricsPages").then((m) => ({ default: m.LyricsCategoryPage })));
const LyricReaderPage = lazy(() => import("./features/lyrics/LyricsPages").then((m) => ({ default: m.LyricReaderPage })));
const AudiobooksPage = lazy(() => import("./features/audiobook/AudiobookPages").then((m) => ({ default: m.AudiobooksPage })));
const AudiobookPage = lazy(() => import("./features/audiobook/AudiobookPages").then((m) => ({ default: m.AudiobookPage })));
const ListenPage = lazy(() => import("./features/audiobook/ListenPage"));
const SettingsPage = lazy(() => import("./features/settings/SettingsPage"));
const StatusPage = lazy(() => import("./features/status/StatusPage"));
const ContactPage = lazy(() => import("./features/contact/ContactPage"));
const AudioCategoriesPage = lazy(() => import("./features/audio/AudioCategoriesPage"));
const AudioCategoryPage = lazy(() => import("./features/audio/AudioCategoryPage"));
const AudioPlayerPage = lazy(() => import("./features/audio/AudioPlayerPage"));
const EventsPage = lazy(() => import("./features/events/EventsPage"));
const EventDetailsPage = lazy(() => import("./features/events/EventDetailsPage"));
const SeriesPage = lazy(() => import("./features/events/SeriesPage"));
const NoticesPage = lazy(() => import("./features/notices/NoticesPage"));
const PanchangPage = lazy(() => import("./features/panchang/PanchangPage"));
const GalleryPage = lazy(() => import("./features/gallery/GalleryPage"));
const SearchPage = lazy(() => import("./features/search/SearchPage"));
const PrivacyPage = lazy(() => import("./features/privacy/PrivacyPage"));

// The calendar is now a view of the Events screen; old links keep their date.
function CalendarRedirect() {
  const [params] = useSearchParams();
  const date = params.get("date");
  return <Navigate to={`/events?${new URLSearchParams({ view: "calendar", ...(date ? { date } : {}) })}`} replace />;
}

function RouteLayout() {
  return <><Outlet /><MiniPlayer /><ProgressSaver /><ConsentBanner /><PageViewTracker /><ScrollRestoration /></>;
}

const routes = [
  { path: "/", element: <HomePage /> },
  { path: "/contact", element: <ContactPage /> },
  { path: "/audio", element: <AudioCategoriesPage /> },
  { path: "/audio/:categoryId", element: <AudioCategoryPage /> },
  { path: "/audio/:categoryId/:trackId", element: <AudioPlayerPage /> },
  { path: "/events", element: <EventsPage /> },
  { path: "/events/calendar", element: <CalendarRedirect /> },
  { path: "/events/series/:slug", element: <SeriesPage /> },
  { path: "/events/:id", element: <EventDetailsPage /> },
  { path: "/notices", element: <NoticesPage /> },
  { path: "/panchang", element: <PanchangPage /> },
  { path: "/search", element: <SearchPage /> },
  { path: "/privacy", element: <PrivacyPage /> },
  { path: "/songs", element: <Navigate to="/audio" replace /> },
  { path: "/gallery", element: <GalleryPage /> },

  { path: "/books", element: <BooksPage /> },
  { path: "/books/:bookId", element: <BookPage /> },
  { path: "/books/:bookId/:chapter", element: <ChapterPage /> },
  { path: "/audiobooks", element: <AudiobooksPage /> },
  { path: "/audiobooks/:bookId", element: <AudiobookPage /> },
  { path: "/audiobooks/:bookId/:chapter", element: <ListenPage /> },
  { path: "/astottara", element: <AstottaraListPage /> },
  { path: "/astottara/:id", element: <AstottaraReaderPage /> },
  { path: "/lyrics", element: <LyricsCategoriesPage /> },
  { path: "/lyrics/:category", element: <LyricsCategoryPage /> },
  { path: "/lyrics/:category/:id", element: <LyricReaderPage /> },
  { path: "/settings", element: <SettingsPage /> },
  { path: "/status", element: <StatusPage /> },
];

const router = createBrowserRouter([{ element: <RouteLayout />, children: routes }]);

export default function App() {
  const { t } = useLang();
  return (
    <ReaderSettingsProvider>
      <PanchangPreferencesProvider>
      <AudioProvider>
      <Suspense fallback={<div className="flex min-h-[100dvh] items-center justify-center bg-app-bar text-white" role="status"><p>{t("common.loadingDots")}</p></div>}>
        <RouterProvider router={router} />
      </Suspense>
      </AudioProvider>
      </PanchangPreferencesProvider>
    </ReaderSettingsProvider>
  );
}
