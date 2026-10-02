import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import PlayerLayout from './layouts/PlayerLayout';
import AdminLayout from './layouts/AdminLayout';

import Landing from '../features/landing/Landing';
import Rules from '../features/rules/Rules';
import Join from '../features/join/Join';
import Leaderboard from '../features/leaderboard/Leaderboard';
import Display from '../features/display/Display';
import Lobby from '../features/player/Lobby';
import Results from '../features/player/Results';
import AdminLogin from '../features/admin/Login';
import AdminOverview from '../features/admin/Overview';
import Participants from '../features/admin/Participants';
import NewSession from '../features/admin/NewSession';
import SessionControl from '../features/admin/SessionControl';
import Questions from '../features/admin/Questions';
import AdminResults from '../features/admin/Results';
import Audit from '../features/admin/Audit';
import { AuthProvider, AuthGuard } from '../features/admin/AuthGuard';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/join" element={<Join />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/display" element={<Display />} />
          </Route>
          
          <Route element={<PlayerLayout />}>
            <Route path="/play/:sessionId" element={<Lobby />} />
            <Route path="/results/:sessionId" element={<Results />} />
          </Route>

          {/* Un-guarded login (so no sidebar) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* Guarded Admin Shell */}
          <Route element={<AuthGuard><AdminLayout /></AuthGuard>}>
            <Route path="/admin" element={<AdminOverview />} />
            <Route path="/admin/participants" element={<Participants />} />
            <Route path="/admin/sessions/new" element={<NewSession />} />
            <Route path="/admin/sessions/:id" element={<SessionControl />} />
            <Route path="/admin/questions" element={<Questions />} />
            <Route path="/admin/results" element={<AdminResults />} />
            <Route path="/admin/leaderboard" element={<Leaderboard />} />
            <Route path="/admin/audit" element={<Audit />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}
