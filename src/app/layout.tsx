import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Muhurta & Panchang', description: 'Placeholder until module 6.' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-cream text-ink">{children}</body>
    </html>
  );
}
