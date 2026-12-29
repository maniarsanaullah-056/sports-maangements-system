import {AdminGate} from '@/components/admin/AdminGate';
export default function Protected({children}){return <AdminGate>{children}</AdminGate>}
