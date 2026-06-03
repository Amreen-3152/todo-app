'use client';
import { Inter } from 'next/font/google';
import { Provider } from 'react-redux';
import { store } from '../store';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ margin: 0, background: '#F5F5F5' }}>
        <Provider store={store}>
          {children}
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        </Provider>
      </body>
    </html>
  );
}
