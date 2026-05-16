'use client';

import { useEffect, useState } from 'react';
import { getSessions } from '@/lib/api';
import { Users, Clock, MousePointer2, ExternalLink, TrendingUp, Globe, ChevronRight, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

type Session = {
    _id: string;
    total_events: number;
    last_activity: string;
    pages_visited: string[];
};

export default function Dashboard() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchSessions = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await getSessions();
            setSessions(data);
        } catch (err) {
            console.error('Failed to fetch sessions:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSessions();
        const interval = setInterval(() => fetchSessions(), 15000); // auto-refresh every 15s
        return () => clearInterval(interval);
    }, []);

    const totalEvents = sessions.reduce((s, sess) => s + sess.total_events, 0);
    const uniquePages = new Set(sessions.flatMap((s) => s.pages_visited)).size;

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <header className="mb-10 flex items-start justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-1">Sessions Overview</h1>
                        <p className="text-slate-500 text-sm">Live user session tracking &amp; behavior analytics.</p>
                    </div>
                    <button
                        onClick={() => fetchSessions(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600 text-sm font-medium shadow-sm transition-all"
                    >
                        <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </header>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                    {[
                        {
                            label: 'Total Sessions',
                            value: sessions.length,
                            icon: Users,
                            color: 'text-blue-600',
                            bg: 'bg-blue-50',
                            trend: '+12% today',
                        },
                        {
                            label: 'Total Events',
                            value: totalEvents,
                            icon: TrendingUp,
                            color: 'text-violet-600',
                            bg: 'bg-violet-50',
                            trend: 'All time',
                        },
                        {
                            label: 'Unique Pages',
                            value: uniquePages,
                            icon: Globe,
                            color: 'text-emerald-600',
                            bg: 'bg-emerald-50',
                            trend: 'Tracked URLs',
                        },
                    ].map(({ label, value, icon: Icon, color, bg, trend }) => (
                        <div key={label} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-sm font-medium text-slate-500">{label}</p>
                                <div className={`p-2.5 rounded-xl ${bg}`}>
                                    <Icon size={18} className={color} />
                                </div>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
                            <p className="text-xs text-slate-400">{trend}</p>
                        </div>
                    ))}
                </div>

                {/* Sessions Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-semibold text-slate-800">Recent Sessions</h2>
                            <p className="text-xs text-slate-400 mt-0.5">Auto-refreshes every 15 seconds</p>
                        </div>
                        <Link
                            href="/heatmap"
                            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            View Heatmap <ExternalLink size={13} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="p-16 text-center">
                            <div className="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
                            <p className="text-slate-400 text-sm">Loading sessions…</p>
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="p-16 text-center">
                            <Users size={40} strokeWidth={1} className="mx-auto text-slate-300 mb-4" />
                            <p className="text-slate-500 font-medium">No sessions yet</p>
                            <p className="text-xs text-slate-400 mt-1">Open the demo page to start tracking.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-3">Session ID</th>
                                        <th className="px-6 py-3">Events</th>
                                        <th className="px-6 py-3">Pages Visited</th>
                                        <th className="px-6 py-3">Last Active</th>
                                        <th className="px-6 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {sessions.map((session, idx) => (
                                        <tr key={session._id} className="hover:bg-slate-50/70 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {idx + 1}
                                                    </div>
                                                    <span className="font-mono text-xs text-slate-500 truncate max-w-[160px]">
                                                        {session._id}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-100 text-violet-700">
                                                    <MousePointer2 size={11} /> {session.total_events}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                                    <Globe size={13} className="text-slate-400" />
                                                    {session.pages_visited.length} page{session.pages_visited.length !== 1 ? 's' : ''}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                                                    <Clock size={13} className="text-slate-400" />
                                                    {formatDistanceToNow(new Date(session.last_activity), { addSuffix: true })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link
                                                    href={`/session/${encodeURIComponent(session._id)}`}
                                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    View Journey <ChevronRight size={14} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
