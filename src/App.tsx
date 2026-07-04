import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './auth/session';
import AppLayout from './components/layout/AppLayout';
import ProfilePickerScreen from './screens/ProfilePickerScreen';
import HomeScreen from './screens/HomeScreen';
import QuestsScreen from './screens/QuestsScreen';
import RewardsScreen from './screens/RewardsScreen';
import ManageScreen from './screens/ManageScreen';
import HistoryScreen from './screens/HistoryScreen';
import ChoreBuilderScreen from './screens/ChoreBuilderScreen';
import PrizeBuilderScreen from './screens/PrizeBuilderScreen';

function AdminRoute({ children }: { children: JSX.Element }) {
  const { member } = useSession();
  if (member?.role !== 'admin') return <Navigate to="/home" replace />;
  return children;
}

export default function App() {
  const { member, loading } = useSession();

  if (loading) {
    return <div className="empty" style={{ paddingTop: 80 }}>Loading Quest Board…</div>;
  }

  if (!member) {
    return <ProfilePickerScreen />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/home" element={<HomeScreen />} />
        <Route path="/quests" element={<QuestsScreen />} />
        <Route
          path="/quests/new"
          element={
            <AdminRoute>
              <ChoreBuilderScreen />
            </AdminRoute>
          }
        />
        <Route
          path="/quests/:id/edit"
          element={
            <AdminRoute>
              <ChoreBuilderScreen />
            </AdminRoute>
          }
        />
        <Route path="/rewards" element={<RewardsScreen />} />
        <Route
          path="/rewards/new"
          element={
            <AdminRoute>
              <PrizeBuilderScreen />
            </AdminRoute>
          }
        />
        <Route
          path="/rewards/:id/edit"
          element={
            <AdminRoute>
              <PrizeBuilderScreen />
            </AdminRoute>
          }
        />
        <Route
          path="/manage"
          element={
            <AdminRoute>
              <ManageScreen />
            </AdminRoute>
          }
        />
        <Route
          path="/manage/history"
          element={
            <AdminRoute>
              <HistoryScreen household />
            </AdminRoute>
          }
        />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  );
}
