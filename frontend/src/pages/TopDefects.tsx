import { useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { getTopDefectLines } from '../services/api';
import type { TopDefectLineResponse } from '../types';
import { Search, TrendingDown, AlertTriangle, Factory } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageLoader } from '../components/LoadingSpinner';

export default function TopDefects() {
    const [factoryId, setFactoryId] = useState('F-001');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [limit, setLimit] = useState(10);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<TopDefectLineResponse[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [searched, setSearched] = useState(false);

    const handleSearch = async () => {
        setError(null);
        setResults([]);

        if (!factoryId || !startDate || !endDate) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            setLoading(true);
            setSearched(true);
            const from = new Date(startDate).toISOString();
            const to = new Date(endDate).toISOString();
            const response = await getTopDefectLines(factoryId, from, to, limit);
            setResults(response);
            toast.success(`Found ${response.length} production lines`);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch data';
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const setQuickRange = (days: number) => {
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - days);

        setStartDate(start.toISOString().slice(0, 16));
        setEndDate(end.toISOString().slice(0, 16));
    };

    const maxDefects = results.length > 0 ? Math.max(...results.map(r => r.totalDefects)) : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Top Defect Lines</h1>
                <p className="text-gray-400 mt-1">Identify production lines with highest defect rates</p>
            </div>

            {/* Search Form */}
            <Card animate="left">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <Input
                        label="Factory ID"
                        value={factoryId}
                        onChange={(e) => setFactoryId(e.target.value)}
                        placeholder="e.g., F-001"
                    />
                    <Input
                        label="From Date/Time"
                        type="datetime-local"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Input
                        label="To Date/Time"
                        type="datetime-local"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                    <Input
                        label="Limit"
                        type="number"
                        value={limit}
                        onChange={(e) => setLimit(parseInt(e.target.value) || 10)}
                        min={1}
                        max={50}
                    />
                    <div className="flex items-end">
                        <Button onClick={handleSearch} loading={loading} className="w-full">
                            <Search className="w-4 h-4" />
                            Analyze
                        </Button>
                    </div>
                </div>

                {/* Quick Range Buttons */}
                <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-gray-500 text-sm self-center mr-2">Quick select:</span>
                    {[
                        { label: 'Last 24h', days: 1 },
                        { label: 'Last 7 Days', days: 7 },
                        { label: 'Last 30 Days', days: 30 },
                        { label: 'Last 90 Days', days: 90 },
                    ].map((range) => (
                        <button
                            key={range.label}
                            onClick={() => setQuickRange(range.days)}
                            className="px-3 py-1.5 text-sm rounded-lg bg-white/5 text-gray-400 
                       hover:bg-white/10 hover:text-white transition-colors"
                        >
                            {range.label}
                        </button>
                    ))}
                </div>
            </Card>

            {/* Loading State */}
            {loading && <PageLoader />}

            {/* Error State */}
            {error && (
                <Card className="animate-fade-in">
                    <div className="flex items-center gap-3 text-red-400">
                        <AlertTriangle className="w-6 h-6" />
                        <div>
                            <p className="font-medium">Error fetching data</p>
                            <p className="text-sm text-red-300 mt-1">{error}</p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Results */}
            {results.length > 0 && !loading && (
                <Card animate="right" className="overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-600 to-red-600">
                                <TrendingDown className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-semibold text-white">
                                Top {results.length} Defective Lines
                            </h2>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Factory className="w-4 h-4" />
                            {factoryId}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium">Rank</th>
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium">Line ID</th>
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium">Total Defects</th>
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium">Events</th>
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium">Defect %</th>
                                    <th className="py-3 px-4 text-left text-gray-400 font-medium w-48">Distribution</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((line, index) => (
                                    <tr
                                        key={line.lineId}
                                        className="table-row opacity-0 animate-fade-up"
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <td className="py-4 px-4">
                                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold
                        ${index === 0 ? 'bg-red-500/20 text-red-400' :
                                                    index === 1 ? 'bg-orange-500/20 text-orange-400' :
                                                        index === 2 ? 'bg-amber-500/20 text-amber-400' :
                                                            'bg-white/5 text-gray-400'}`}
                                            >
                                                {index + 1}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 font-mono text-primary-400">{line.lineId}</td>
                                        <td className="py-4 px-4 font-semibold text-white">{line.totalDefects.toLocaleString()}</td>
                                        <td className="py-4 px-4 text-gray-300">{line.eventCount.toLocaleString()}</td>
                                        <td className="py-4 px-4">
                                            <span className={`font-medium ${line.defectsPercent > 50 ? 'text-red-400' :
                                                line.defectsPercent > 25 ? 'text-amber-400' :
                                                    'text-factory-400'
                                                }`}>
                                                {line.defectsPercent.toFixed(2)}%
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="progress-bar">
                                                <div
                                                    className={`progress-fill ${index === 0 ? '!from-red-500 !to-red-400' :
                                                        index === 1 ? '!from-orange-500 !to-orange-400' :
                                                            index === 2 ? '!from-amber-500 !to-amber-400' : ''
                                                        }`}
                                                    style={{
                                                        width: `${(line.totalDefects / maxDefects) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* Empty State */}
            {searched && results.length === 0 && !loading && !error && (
                <Card className="animate-fade-in">
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <TrendingDown className="w-12 h-12 mb-4 opacity-50" />
                        <p className="text-lg">No defect data found for the selected criteria</p>
                        <p className="text-sm mt-2">Try adjusting the date range or factory ID</p>
                    </div>
                </Card>
            )}

            {/* Initial State */}
            {!searched && !loading && (
                <Card className="animate-fade-in">
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <Search className="w-12 h-12 mb-4 opacity-50" />
                        <p className="text-lg">Enter a factory ID and date range to analyze defects</p>
                    </div>
                </Card>
            )}
        </div>
    );
}
