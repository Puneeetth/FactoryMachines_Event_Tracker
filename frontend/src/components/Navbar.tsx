import { Link, useLocation } from 'react-router-dom';
import { Factory, BarChart3, Upload, TrendingDown, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/ingest', label: 'Ingest Events', icon: Upload },
    { path: '/stats', label: 'Machine Stats', icon: Factory },
    { path: '/defects', label: 'Top Defects', icon: TrendingDown },
];

export default function Navbar() {
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="glass-dark sticky top-0 z-50 border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-primary-600 to-factory-600 
                          group-hover:shadow-glow transition-shadow duration-300">
                            <Factory className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-gradient hidden sm:block">
                            Factory Tracker
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Nav */}
                {mobileOpen && (
                    <div className="md:hidden py-4 border-t border-white/5 animate-fade-in">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-lg 
                            ${isActive ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}
                            transition-colors`}
                                >
                                    <Icon className="w-5 h-5" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </nav>
    );
}
