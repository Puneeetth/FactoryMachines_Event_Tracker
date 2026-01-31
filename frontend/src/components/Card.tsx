import type { ReactNode, CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';

interface CardProps {
    children: ReactNode;
    className?: string;
    animate?: 'left' | 'right' | 'up';
    delay?: number;
    style?: CSSProperties;
}

export function Card({ children, className = '', animate, delay = 0, style }: CardProps) {
    const animationClass = animate
        ? animate === 'left'
            ? 'animate-slide-in-left'
            : animate === 'right'
                ? 'animate-slide-in-right'
                : 'animate-fade-up'
        : '';

    const delayClass = delay > 0 ? `animation-delay-${delay}` : '';

    return (
        <div
            className={`card opacity-0 ${animationClass} ${delayClass} ${className}`}
            style={{ animationDelay: delay > 0 ? `${delay}ms` : undefined, ...style }}
        >
            {children}
        </div>
    );
}

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    className?: string;
    animate?: 'left' | 'right';
    delay?: number;
}

export function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    trendValue,
    className = '',
    animate,
    delay = 0,
}: StatCardProps) {
    const animationClass = animate
        ? animate === 'left'
            ? 'animate-slide-in-left'
            : 'animate-slide-in-right'
        : '';

    const trendColors = {
        up: 'text-factory-400',
        down: 'text-red-400',
        neutral: 'text-gray-400',
    };

    return (
        <div
            className={`stat-card opacity-0 ${animationClass} ${className}`}
            style={{ animationDelay: delay > 0 ? `${delay}ms` : undefined }}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-gray-400 text-sm font-medium">{title}</p>
                    <p className="text-3xl font-bold mt-2 text-white">{value}</p>
                    {trend && trendValue && (
                        <p className={`text-sm mt-2 ${trendColors[trend]}`}>{trendValue}</p>
                    )}
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-primary-600/20 to-factory-600/20 
                      border border-primary-500/20">
                    <Icon className="w-6 h-6 text-primary-400" />
                </div>
            </div>
        </div>
    );
}
