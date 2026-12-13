import { HomeIcon, UsersIcon } from '@heroicons/react/24/solid';
import './globals.css';
import Link from "next/link";
import Navbar from './componets/Navbar';

export const metadata = {
  title: 'The Voice Movement - Past Papers Portal',
  description: 'Access and download free educational past papers.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-400 min-h-screen overflow-x-hidden text-gray-800 font-sans">
          <Navbar></Navbar>
        <main className="max-w-6xl w-full mx-auto px-3 py-4 sm:px-4 sm:py-8 min-w-0">{children}
          
        </main>
        <footer className="bg-gray-900 text-gray-400 px-3 sm:px-4 sm:py-6 py-5 w-full min-w-0 sm:mt-12 mt-8 text-center text-xs sm:text-sm">
        Copyright &copy; THE VOICE MOVEMENT {new Date().getFullYear()}. All rights reserved.
        </footer>
      </body>
    </html>
  );
}