'use client';
import { ErrorState } from '@/components/ui/States';
export default function ErrorPage({reset}){return <div className="shell py-16"><ErrorState message="This page could not be loaded." retry={reset}/></div>}
