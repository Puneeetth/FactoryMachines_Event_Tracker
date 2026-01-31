import { useState } from 'react';
import { Card, StatCard } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { getMachineStats } from '../services/api';
import type { StatsResponse } from '../types';
import {
    Search,
    Activity,
    AlertTriangle,
    BarChart3,
    Clock,
    CheckCircle,
    XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { PageLoader } from '../components/LoadingSpinner';

export default function MachineStats() {
    const [machineId, setMachineId] = useState('M-001');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<StatsResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async () => {
        setError(null);
        setStats(null);

        if (!machineId || !startDate || !endDate) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            setLoading(true);
            const start = new Date(startDate).toISOString();
            const end = new Date(endDate).toISOString();
            const response = await getMachineStats(machineId, start, end);
            setStats(response);
            toast.success('Stats loaded successfully!');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to fetch stats';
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">Machine Statistics</h1>
                <p className="text-gray-400 mt-1">View detailed machine performance metrics</p>
            </div>

            {/* Search Form */}
            <Card animate="left">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Input
                        label="Machine ID"
                        value={machineId}
                        onChange={(e) => setMachineId(e.target.value)}
                        placeholder="e.g., M-001"
                    />
                    <Input
                        label="Start Date/Time"
                        type="datetime-local"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Input
                        label="End Date/Time"
                        type="datetime-local"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                    <div className="flex items-end">
                        <Button onClick={handleSearch} loading={loading} className="w-full">
                            <Search className="w-4 h-4" />
                            Search
                        </Button>
                    </div>
                </div>

                {/* Quick Range Buttons */}
                <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-gray-500 text-sm self-center mr-2">Quick select:</span>
                    {[
                        { label: 'Last Hour', days: 0, hours: 1 },
                        { label: 'Last 24h', days: 1 },
                        { label: 'Last 7 Days', days: 7 },
                        { label: 'Last 30 Days', days: 30 },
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
                        <XCircle className="w-6 h-6" />
                        <div>
                            <p className="font-medium">Error fetching statistics</p>
                            <p className="text-sm text-red-300 mt-1">{error}</p>
                        </div>
                    </div>
                </Card>
            )}

            {/* Results */}
            {stats && !loading && (
                <div className="space-y-6 animate-fade-in">
                    {/* Machine Header */}
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-primary-600 to-factory-600">
                                <Activity className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">{stats.machineId}</h2>
                                <p className="text-gray-400 text-sm">
                                    {new Date(stats.start).toLocaleString()} — {new Date(stats.end).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Status Badge */}
                        <div className={stats.status === 'Healthy' ? 'status-healthy' : 'status-warning'}>
                            {stats.status === 'Healthy' ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <AlertTriangle className="w-4 h-4 mr-2" />
                            )}
                            {stats.status}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard
                            title="Total Events"
                            value={stats.eventsCount.toLocaleString()}
                            icon={BarChart3}
                            animate="left"
                            delay={0}
                        />
                        <StatCard
                            title="Total Defects"
                            value={stats.defectsCount.toLocaleString()}
                            icon={AlertTriangle}
                            animate="right"
                            delay={100}
                        />
                        <StatCard
                            title="Avg Defect Rate"
                            value={`${stats.avgDefectRate.toFixed(2)}%`}
                            icon={Activity}
                            animate="left"
                            delay={200}
                        />
                        <StatCard
                            title="Time Range"
                            value={`${Math.round((new Date(stats.end).getTime() - new Date(stats.start).getTime()) / (1000 * 60 * 60))}h`}
                            icon={Clock}
                            animate="right"
                            delay={300}
                        />
                    </div>

                    {/* Visual Indicator */}
                    <Card animate="up" className="opacity-0" style={{ animationDelay: '400ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Defect Rate Analysis</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-400">Defect Rate</span>
                                <span className={stats.status === 'Healthy' ? 'text-factory-400' : 'text-amber-400'}>
                                    {stats.avgDefectRate.toFixed(2)}%
                                </span>
                            </div>
                            <div className="progress-bar">
                                <div
                                    className={`progress-fill ${stats.status === 'Warning' ? '!from-amber-500 !to-red-500' : ''}`}
                                    style={{ width: `${Math.min(stats.avgDefectRate, 100)}%` }}
                                />
                            </div>
                            <p className="text-sm text-gray-500">
                                {stats.status === 'Healthy'
                                    ? 'Machine is operating within normal parameters.'
                                    : 'Elevated defect rate detected. Consider inspection.'}
                            </p>
                        </div>
                    </Card>
                </div>
            )}

            {/* Empty State */}
            {!stats && !loading && !error && (
                <Card className="animate-fade-in">
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <Search className="w-12 h-12 mb-4 opacity-50" />
                        <p className="text-lg">Enter a machine ID and date range to view statistics</p>
                    </div>
                </Card>
            )}
        </div>
    );
}
