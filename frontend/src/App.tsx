import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/components/AuthProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { QuizCatalogPage } from './pages/QuizCatalogPage';
import { QuizDetailsPage } from './pages/QuizDetailsPage';
import { QuizTakingPage } from './pages/QuizTakingPage';
import { ResultsPage } from './pages/ResultsPage';
import { MyQuizzesPage } from './pages/MyQuizzesPage';
import { QuizEditorPage } from './pages/QuizEditorPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage';
import { AdminQuizzesPage } from './pages/AdminQuizzesPage';
import { ProfilePage } from './pages/ProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { PublicRoute, ProtectedRoute, AdminRoute } from './components/route-guards';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router basename="/ReQuiz">
          <div className="flex flex-col min-h-screen bg-background text-text">
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                <Route path="/verify-email" element={<PublicRoute><VerifyEmailPage /></PublicRoute>} />
                <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
                <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />

                {/* Protected Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/profile/edit" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
                <Route path="/quizzes" element={<ProtectedRoute><QuizCatalogPage /></ProtectedRoute>} />
                <Route path="/quizzes/:id" element={<ProtectedRoute><QuizDetailsPage /></ProtectedRoute>} />
                <Route path="/quiz/:quizId" element={<ProtectedRoute><QuizTakingPage /></ProtectedRoute>} />
                <Route path="/quiz-taking/:quizId/start" element={<ProtectedRoute><QuizTakingPage /></ProtectedRoute>} />
                <Route path="/quizzes/:quizId/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
                <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
                <Route path="/my-quizzes" element={<ProtectedRoute><MyQuizzesPage /></ProtectedRoute>} />
                <Route path="/create-quiz" element={<ProtectedRoute><QuizEditorPage /></ProtectedRoute>} />
                <Route path="/edit-quiz/:id" element={<ProtectedRoute><QuizEditorPage /></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
                <Route path="/admin/categories" element={<AdminRoute><AdminCategoriesPage /></AdminRoute>} />
                <Route path="/admin/quizzes" element={<AdminRoute><AdminQuizzesPage /></AdminRoute>} />
              </Routes>
            </main>
            <Toaster richColors position="top-right" />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
