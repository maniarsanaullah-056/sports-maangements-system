import './admin-premium.css';
export const metadata = {title:'Admin',robots:{index:false,follow:false}};
export default function AdminLayout({children}) {return <div className="min-h-dvh bg-canvas">{children}</div>}
