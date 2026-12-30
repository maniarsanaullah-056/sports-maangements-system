import './globals.css';
import { ToastProvider } from '@/components/ui/Toast';
import {SmartSportLoader} from '@/components/ui/SmartSportLoader';
import {initialThemeScript} from '@/lib/theme';
export const metadata = {
  title: { default: 'Sports Management | Book your game', template: '%s | Sports Management' },
  description: 'Explore sports venues, plan your game and manage bookings in one place.',
};
export default function RootLayout({ children }) {
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:initialThemeScript}}/></head><body><ToastProvider>{children}<SmartSportLoader/></ToastProvider></body></html>;
}