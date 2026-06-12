import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'

export const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
            </div>
            <span>&copy; {new Date().getFullYear()} ReQuiz. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/" className="text-text-secondary hover:text-text transition-colors">
              Home
            </Link>
            <Link to="/quizzes" className="text-text-secondary hover:text-text transition-colors">
              Quizzes
            </Link>
            <Link to="/leaderboard" className="text-text-secondary hover:text-text transition-colors">
              Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
