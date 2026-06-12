import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface MainLayoutProps {
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const maxWidthClasses = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[1400px]',
  full: 'max-w-full',
};

export function MainLayout({ children, maxWidth = 'lg' }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Header />
      <main className="flex-grow">
        <div className={`mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${maxWidthClasses[maxWidth]}`}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
