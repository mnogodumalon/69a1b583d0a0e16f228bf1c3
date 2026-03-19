import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import AngebotePage from '@/pages/AngebotePage';
import AngebotspositionenPage from '@/pages/AngebotspositionenPage';
import BeraterPage from '@/pages/BeraterPage';
import KundenPage from '@/pages/KundenPage';
import LeistungenPage from '@/pages/LeistungenPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="angebote" element={<AngebotePage />} />
          <Route path="angebotspositionen" element={<AngebotspositionenPage />} />
          <Route path="berater" element={<BeraterPage />} />
          <Route path="kunden" element={<KundenPage />} />
          <Route path="leistungen" element={<LeistungenPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}