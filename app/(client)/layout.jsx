import { ClientHeader, ClientFooter } from '@/components/client/ClientShell';
export default function ClientLayout({children}) {
  return <div className="client-shell min-h-dvh flex flex-col"><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-white p-3 rounded">Skip to content</a><ClientHeader/><main id="main" className="flex-1">{children}</main><ClientFooter/></div>;
}
