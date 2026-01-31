import { Link } from 'react-router-dom';
import { StatCard } from '../components/Card';
import {
    Factory,
    Upload,
    BarChart3,
    TrendingDown,
    Zap,
    Shield,
    Clock,
    AlertTriangle
} from 'lucide-react';

export default function Dashboard() {
    const features = [
        {
            title: 'Ingest Events',
            description: 'Submit batch machine events for processing',
            icon: Upload,
            link: '/ingest',
            color: 'from-blue-600 to-cyan-600',
        },
        {
            title: 'Machine Stats',
            description: 'View detailed machine statistics and health',
            icon: BarChart3,
            link: '/stats',
            color: 'from-purple-600 to-pink-600',
        },
        {
            title: 'Top Defects',
            description: 'Analyze production lines with highest defect rates',
            icon: TrendingDown,
            link: '/defects',
            color: 'from-orange-600 to-red-600',
        },
    ];

    return (
        <div className="space-y-8">
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900/50 to-dark-200 p-8 md:p-12 border border-white/10">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L2c+PC9zdmc+')] opacity-50" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-primary-600 to-factory-600 shadow-glow">
                            <Factory className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-white">
                            Factory Event Tracker
                        </h1>
                    </div>
                    <p className="text-gray-400 text-lg max-w-2xl">
                        Real-time monitoring and analytics for factory machine events.
                        Track performance, identify defects, and optimize production.
                    </p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Real-time Processing"
                    value="<50ms"
                    icon={Zap}
                    animate="left"
                    delay={0}
                />
                <StatCard
                    title="Deduplication"
                    value="Enabled"
                    icon={Shield}
                    animate="right"
                    delay={100}
                />
                <StatCard
                    title="Batch Support"
                    value="50 events"
                    icon={Clock}
                    animate="left"
                    delay={200}
                />
                <StatCard
                    title="Smart Alerts"
                    value="Active"
                    icon={AlertTriangle}
                    animate="right"
                    delay={300}
                />
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                        <Link
                            key={feature.title}
                            to={feature.link}
                            className={`group card opacity-0 animate-fade-up hover:border-primary-500/50`}
                            style={{ animationDelay: `${400 + index * 100}ms` }}
                        >
                            <div className={`p-4 rounded-xl bg-gradient-to-br ${feature.color} 
                            w-fit mb-4 group-hover:shadow-glow transition-shadow duration-300`}>
                                <Icon className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-gradient transition-colors">
                                {feature.title}
                            </h3>
                            <p className="text-gray-400">
                                {feature.description}
                            </p>
                            <div className="mt-4 text-primary-400 font-medium group-hover:translate-x-2 transition-transform duration-300">
                                Get Started →
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* API Info */}
            <div className="card opacity-0 animate-fade-up" style={{ animationDelay: '700ms' }}>
                <h2 className="text-xl font-semibold text-white mb-4">API Endpoints</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="py-3 px-4 text-gray-400 font-medium">Method</th>
                                <th className="py-3 px-4 text-gray-400 font-medium">Endpoint</th>
                                <th className="py-3 px-4 text-gray-400 font-medium">Description</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="table-row">
                                <td className="py-3 px-4">
                                    <span className="px-2 py-1 rounded bg-green-500/20 text-green-400 text-sm font-mono">
                                        POST
                                    </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-primary-400">/events/batch</td>
                                <td className="py-3 px-4 text-gray-300">Ingest batch of machine events</td>
                            </tr>
                            <tr className="table-row">
                                <td className="py-3 px-4">
                                    <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-400 text-sm font-mono">
                                        GET
                                    </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-primary-400">/stats</td>
                                <td className="py-3 px-4 text-gray-300">Get machine statistics by ID and time range</td>
                            </tr>
                            <tr className="table-row">
                                <td className="py-3 px-4">
                                    <span className="px-2 py-1 rounded bg-blue-500/20 text-blue-400 text-sm font-mono">
                                        GET
                                    </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-primary-400">/stats/top-defect-lines</td>
                                <td className="py-3 px-4 text-gray-300">Get top defective production lines</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
