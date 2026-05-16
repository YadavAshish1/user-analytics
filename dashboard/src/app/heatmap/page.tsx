'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getHeatmapData, getSessions } from '@/lib/api';
import { ArrowLeft, Crosshair, Search, Info, MousePointer2 } from 'lucide-react';
import Link from 'next/link';

type ClickPoint = {
    _id: string;
    x: number;
    y: number;
    screen_width: number;
    screen_height: number;
};

export default function HeatmapPage() {
    const [pageUrls, setPageUrls] = useState<string[]>([]);
    const [selectedUrl, setSelectedUrl] = useState('');
    const [clickPoints, setClickPoints] = useState<ClickPoint[]>([]);
    const [loading, setLoading] = useState(false);
    const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Fetch all unique page URLs from sessions
    useEffect(() => {
        getSessions().then((sessions: any[]) => {
            const allUrls = sessions.flatMap((s: any) => s.pages_visited || []);
            const unique = [...new Set(allUrls)] as string[];
            setPageUrls(unique);
            if (unique.length > 0) setSelectedUrl(unique[0]);
        });
    }, []);

    // Fetch click data when URL changes
    useEffect(() => {
        if (!selectedUrl) return;
        setLoading(true);
        getHeatmapData(selectedUrl)
            .then(setClickPoints)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [selectedUrl]);

    // Draw heatmap on canvas
    const drawHeatmap = useCallback(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container || clickPoints.length === 0) return;

        const W = container.clientWidth;
        const H = container.clientHeight;
        canvas.width = W;
        canvas.height = H;
        setCanvasSize({ width: W, height: H });

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, W, H);

        clickPoints.forEach((point) => {
            const refW = point.screen_width || 1280;
            const refH = point.screen_height || 720;

            // Scale coordinates to canvas
            const scaledX = (point.x / refW) * W;
            const scaledY = (point.y / refH) * H;

            const radius = 40;
            const gradient = ctx.createRadialGradient(scaledX, scaledY, 0, scaledX, scaledY, radius);
            gradient.addColorStop(0, 'rgba(255, 50, 50, 0.35)');
            gradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.15)');
            gradient.addColorStop(1, 'rgba(255, 255, 50, 0)');

            ctx.beginPath();
            ctx.arc(scaledX, scaledY, radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Dot center
            ctx.beginPath();
            ctx.arc(scaledX, scaledY, 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(220, 38, 38, 0.8)';
            ctx.fill();
        });
    }, [clickPoints]);

    useEffect(() => {
        drawHeatmap();
    }, [drawHeatmap]);

    return (
        <div className="min-h-screen bg-slate-900 p-8">
            <div className="max-w-7xl mx-auto">
                <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors font-medium">
                    <ArrowLeft size={16} /> Back to Sessions
                </Link>

                <header className="mb-8 flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                            <Crosshair size={28} className="text-red-400" />
                            Click Heatmap
                        </h1>
                        <p className="text-slate-400">Visual representation of where users are clicking on your pages.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-2.5 border border-slate-700 w-full max-w-md">
                        <Search size={16} className="text-slate-400 flex-shrink-0" />
                        <select
                            value={selectedUrl}
                            onChange={(e) => setSelectedUrl(e.target.value)}
                            className="bg-transparent text-white text-sm w-full outline-none cursor-pointer"
                        >
                            {pageUrls.length === 0 && (
                                <option value="">No tracked pages found</option>
                            )}
                            {pageUrls.map((url) => (
                                <option key={url} value={url} className="bg-slate-800">
                                    {url}
                                </option>
                            ))}
                        </select>
                    </div>
                </header>

                {/* Stats Bar */}
                <div className="flex items-center gap-6 mb-6">
                    <div className="flex items-center gap-2 text-slate-300">
                        <MousePointer2 size={16} className="text-red-400" />
                        <span className="text-sm">
                            <span className="font-bold text-white text-lg mr-1">{clickPoints.length}</span>
                            click{clickPoints.length !== 1 ? 's' : ''} recorded
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <Info size={14} />
                        Coordinates are viewport-relative, scaled to canvas size
                    </div>
                </div>

                {/* Heatmap Canvas */}
                <div
                    ref={containerRef}
                    className="relative bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden"
                    style={{ height: '560px' }}
                >
                    {/* Page wireframe guide */}
                    <div className="absolute inset-0 flex flex-col gap-3 p-6 opacity-10 pointer-events-none select-none">
                        <div className="h-10 bg-slate-400 rounded w-full" />
                        <div className="flex gap-3 flex-1">
                            <div className="w-48 bg-slate-400 rounded" />
                            <div className="flex-1 flex flex-col gap-3">
                                <div className="h-32 bg-slate-400 rounded" />
                                <div className="h-20 bg-slate-400 rounded" />
                                <div className="h-20 bg-slate-400 rounded" />
                            </div>
                        </div>
                    </div>

                    {loading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-800/80 text-slate-300 text-sm">
                            Loading click data...
                        </div>
                    )}

                    {!loading && clickPoints.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-3">
                            <MousePointer2 size={40} strokeWidth={1} />
                            <p>No clicks recorded for this page yet.</p>
                            <p className="text-xs">Select the demo page to see click data.</p>
                        </div>
                    )}

                    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
                </div>

                {/* Legend */}
                <div className="mt-4 flex items-center gap-6 justify-center">
                    {[
                        { color: 'bg-red-500', label: 'High density' },
                        { color: 'bg-orange-400', label: 'Medium density' },
                        { color: 'bg-yellow-300', label: 'Low density' },
                    ].map(({ color, label }) => (
                        <div key={label} className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-full ${color} opacity-80`} />
                            <span className="text-xs text-slate-400">{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
