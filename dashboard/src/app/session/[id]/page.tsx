'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSessionEvents } from '@/lib/api';
import { ArrowLeft, MousePointer, Eye, Clock, Monitor, Globe } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

type Event = {
    _id: string;
    session_id: string;
    event_type: 'page_view' | 'click';
    page_url: string;
    timestamp: string;
    x?: number;
    y?: number;
    target_tag?: string;
    target_id?: string;
    screen_width?: number;
    screen_height?: number;
};

export default function SessionDetailPage() {
    const params = useParams();
    const sessionId = params.id as string;
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (sessionId) {
            getSessionEvents(decodeURIComponent(sessionId))
                .then(setEvents)
                .catch(console.error)
                .finally(() => setLoading(false));
        }
    }, [sessionId]);

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-4xl mx-auto">
                <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors font-medium">
                    <ArrowLeft size={16} /> Back to Sessions
                </Link>

                <header className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-900 mb-1">User Journey</h1>
                    <p className="text-sm text-slate-400 font-mono bg-slate-100 inline-block px-3 py-1 rounded-full">
                        {decodeURIComponent(sessionId)}
                    </p>
                </header>

                {loading ? (
                    <div className="text-center py-20 text-slate-400">Loading events...</div>
                ) : events.length === 0 ? (
                    <div className="text-center py-20 text-slate-400">No events found for this session.</div>
                ) : (
                    <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />

                        <div className="space-y-4">
                            {events.map((event, index) => (
                                <div key={event._id} className="relative flex items-start gap-6 pl-16">
                                    {/* Timeline dot */}
                                    <div className={`absolute left-3.5 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-slate-50 z-10
                                        ${event.event_type === 'page_view' ? 'bg-blue-500' : 'bg-purple-500'}`}>
                                        {event.event_type === 'page_view'
                                            ? <Eye size={10} className="text-white" />
                                            : <MousePointer size={10} className="text-white" />
                                        }
                                    </div>

                                    {/* Event Card */}
                                    <div className="flex-1 bg-white rounded-xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide
                                                    ${event.event_type === 'page_view' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                    {event.event_type.replace('_', ' ')}
                                                </span>
                                                <span className="text-slate-400 text-xs">#{index + 1}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                                <Clock size={12} />
                                                {format(new Date(event.timestamp), 'HH:mm:ss')}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 mb-3">
                                            <Globe size={14} className="text-slate-400 flex-shrink-0" />
                                            <p className="text-sm text-slate-600 truncate font-mono">{event.page_url}</p>
                                        </div>

                                        {event.event_type === 'click' && (
                                            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
                                                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                    <span className="font-medium text-slate-700">Coords:</span>
                                                    ({event.x}, {event.y})
                                                </div>
                                                {event.target_tag && (
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                        <span className="font-medium text-slate-700">Element:</span>
                                                        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">&lt;{event.target_tag?.toLowerCase()}{event.target_id ? ` #${event.target_id}` : ''}&gt;</code>
                                                    </div>
                                                )}
                                                {event.screen_width && (
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-auto">
                                                        <Monitor size={12} />
                                                        {event.screen_width}×{event.screen_height}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* End marker */}
                        <div className="relative flex items-center pl-16 mt-4">
                            <div className="absolute left-3.5 w-5 h-5 rounded-full bg-slate-300 ring-4 ring-slate-50" />
                            <p className="text-sm text-slate-400 italic">End of session</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
