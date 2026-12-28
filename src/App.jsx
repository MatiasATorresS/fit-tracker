import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import Toast from './components/Toast.jsx'
import { AppProvider } from './context/AppContext.jsx'
import ExerciseDetail from './pages/ExerciseDetail.jsx'
import Home from './pages/Home.jsx'
import Library from './pages/Library.jsx'
import Perfil from './pages/Perfil.jsx'
import Progress from './pages/Progress.jsx'
import RoutineDetail from './pages/RoutineDetail.jsx'
import Routines from './pages/Routines.jsx'
import SessionDetail from './pages/SessionDetail.jsx'
import Settings from './pages/Settings.jsx'
import Workout from './pages/Workout.jsx'

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="rutinas" element={<Routines />} />
            <Route path="rutinas/:routineId" element={<RoutineDetail />} />
            <Route path="biblioteca" element={<Library />} />
            <Route path="biblioteca/:exerciseId" element={<ExerciseDetail />} />
            <Route path="progreso" element={<Progress />} />
            <Route path="historial/:sessionId" element={<SessionDetail />} />
            <Route path="perfil" element={<Perfil />} />
            <Route path="ajustes" element={<Settings />} />
          </Route>
          <Route path="entrenar" element={<Workout />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </HashRouter>
    </AppProvider>
  )
}
