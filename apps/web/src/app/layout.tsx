import type { Metadata } from 'next';
import { ThemeProvider } from '../providers/ThemeProvider';
import { ReduxProvider } from '../providers/ReduxProvider';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'GitHub User Search',
  description: 'Search GitHub users with advanced filters',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <ReduxProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}

