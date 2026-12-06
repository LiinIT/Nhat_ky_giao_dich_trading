import { useTranslation } from 'react-i18next';
import { lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/authContext';
import { AccountFilterProvider } from './hooks/accountFilter';
import { AiUnlockProvider } from './hooks/aiUnlock';
import { isSupabaseConfigured } from './lib/supabase';
import { AppLayout } from './components/AppLayout';
import { LoadingState } from './components/StateViews';
import { LoginPage } from './pages/auth/LoginPage';
import { SetupMissingPage } from './pages/auth/SetupMissingPage';

const OverviewPage = lazy(() => import('./pages/overview/OverviewPage').then((m) => ({ default: m.OverviewPage })));
const JournalPage = lazy(() => import('./pages/journal/JournalPage').then((m) => ({ default: m.JournalPage })));
const AnalysisPage = lazy(() => import('./pages/analysis/AnalysisPage').then((m) => ({ default: m.AnalysisPage })));
const NewsPage = lazy(() => import('./pages/news/NewsPage').then((m) => ({ default: m.NewsPage })));
const MarketPage = lazy(() => import('./pages/market/MarketPage').then((m) => ({ default: m.MarketPage })));
const BetsPage = lazy(() => import('./pages/bets/BetsPage').then((m) => ({ default: m.BetsPage })));
const GuidePage = lazy(() => import('./pages/guide/GuidePage').then((m) => ({ default: m.GuidePage })));
const FriendsPage = lazy(() => import('./pages/friends/FriendsPage').then((m) => ({ default: m.FriendsPage })));
const AdminPage = lazy(() => import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));
const CoursePage = lazy(() => import('./pages/course/CoursePage').then((m) => ({ default: m.CoursePage })));
const VentPage = lazy(() => import('./pages/vent/VentPage').then((m) => ({ default: m.VentPage })));
const AccountsPage = lazy(() => import('./pages/accounts/AccountsPage').then((m) => ({ default: m.AccountsPage })));

export function App() {
  const { session, isLoading } = useAuth();
  const { t } = useTranslation();

  if (!isSupabaseConfigured) return <SetupMissingPage />;
  if (isLoading) return <LoadingState label={t('shell.checkingSession')} />;
  if (!session) return <LoginPage />;

  return (
    <AccountFilterProvider>
      <AiUnlockProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="journal" element={<JournalPage />} />
            <Route path="analysis" element={<AnalysisPage />} />
            <Route path="news" element={<NewsPage />} />
            <Route path="bets" element={<BetsPage />} />
            <Route path="market" element={<MarketPage />} />
            <Route path="friends" element={<FriendsPage />} />
            <Route path="vent" element={<VentPage />} />
            <Route path="accounts" element={<AccountsPage />} />
            <Route path="course" element={<CoursePage />} />
            <Route path="guide" element={<GuidePage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
      </AiUnlockProvider>
    </AccountFilterProvider>
  );
}
