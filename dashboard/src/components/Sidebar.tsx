'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Flame, Activity } from 'lucide-react';

const navItems = [
    { href: '/', label: 'Sessions', icon: LayoutDashboard },
    { href: '/heatmap', label: 'Heatmap', icon: Flame },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-60 min-h-screen bg-slate-900 text-white flex flex-col flex-shrink-0">
            {/* Logo */}
            <div className="px-6 py-6 border-b border-slate-700/60">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center flex-shrink-0">
                        <Activity size={16} className="text-white" />
                    </div>
                    <div>
                        <p className="font-bold text-sm leading-tight">CausalFunnel</p>
                        <p className="text-xs text-slate-400 leading-tight">Analytics</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                                ${isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                        >
                            <Icon size={17} />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-700/60">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <p className="text-xs text-slate-400">Tracking active</p>
                </div>
            </div>
        </aside>
    );
}
