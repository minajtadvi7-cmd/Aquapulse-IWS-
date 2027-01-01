/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { AquaPulseProvider, useAquaPulse } from './context/AquaPulseContext';
import { AuthScreen } from './components/AuthScreen';
import { AppShell } from './components/AppShell';
import { ToastStack } from './components/ToastStack';

import { DashboardPage } from './pages/DashboardPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { SurgeEnginePage } from './pages/SurgeEnginePage';
import { SensorsPage } from './pages/SensorsPage';
import { AiEnginePage } from './pages/AiEnginePage';
import { GisMapPage } from './pages/GisMapPage';
import { ContaminationPage } from './pages/ContaminationPage';
import { AlertsPage } from './pages/AlertsPage';
import { TechniciansPage } from './pages/TechniciansPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { FeasibilityPage } from './pages/FeasibilityPage';
import { ImpactPage } from './pages/ImpactPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';

function MainRouter() {
  const { user, authReady, activePage } = useAquaPulse();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#081221] text-white">
        <div className="text-center space-y-2">
          <div className="font-display text-xl font-bold tracking-tight">
            AquaPulse <span className="text-teal-400">IWS</span>
          </div>
          <div className="text-xs text-slate-400">Initializing control platform...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen />
        <ToastStack />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'simulator':
        return <SimulatorPage />;
      case 'surge_engine':
        return <SurgeEnginePage />;
      case 'sensors':
        return <SensorsPage />;
      case 'ai_engine':
        return <AiEnginePage />;
      case 'gis_map':
        return <GisMapPage />;
      case 'contamination':
        return <ContaminationPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'technicians':
        return <TechniciansPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'architecture':
        return <ArchitecturePage />;
      case 'feasibility':
        return <FeasibilityPage />;
      case 'impact':
        return <ImpactPage />;
      case 'roadmap':
        return <RoadmapPage />;
      case 'reports':
        return <ReportsPage />;
      case 'admin':
        return <AdminPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AppShell>
      {renderPage()}
      <ToastStack />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AquaPulseProvider>
        <MainRouter />
      </AquaPulseProvider>
    </ErrorBoundary>
  );
}
