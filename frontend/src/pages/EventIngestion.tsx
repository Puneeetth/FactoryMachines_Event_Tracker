import { useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Textarea } from '../components/Input';
import { ingestEvents } from '../services/api';
import type { BatchIngestResponse, EventRequest } from '../types';
import { CheckCircle, XCircle, Copy, RefreshCw, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const sampleEvents: EventRequest[] = [
    {
        eventId: 'EVT-001',
        eventTime: new Date().toISOString(),
        machineId: 'M-001',
        factoryId: 'F-001',
        lineId: 'L-001',
        durationMs: 5000,
        defectCount: 2,
    },
    {
        eventId: 'EVT-002',
        eventTime: new Date().toISOString(),
        machineId: 'M-002',
        factoryId: 'F-001',
        lineId: 'L-002',
        durationMs: 3500,
        defectCount: 0,
    },
];

export default function EventIngestion() {
    const [jsonInput, setJsonInput] = useState(JSON.stringify(sampleEvents, null, 2));
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<BatchIngestResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        setError(null);
        setResult(null);

        try {
            const events: EventRequest[] = JSON.parse(jsonInput);
            if (!Array.isArray(events)) {
                throw new Error('Input must be a JSON array of events');
            }

            setLoading(true);
            const response = await ingestEvents(events);
            setResult(response);
            toast.success(`Successfully processed ${events.length} events!`);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to process events';
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const handleCopySample = () => {
        setJsonInput(JSON.stringify(sampleEvents, null, 2));
        toast.success('Sample events loaded!');
    };

    const handleClear = () => {
        setJsonInput('[]');
        setResult(null);
        setError(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">Event Ingestion</h1>
                    <p className="text-gray-400 mt-1">Submit batch machine events for processing</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Section */}
                <Card animate="left">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">Event JSON</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={handleCopySample}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                                title="Load sample"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                            <button
                                onClick={handleClear}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                                title="Clear"
                            >
                                <RefreshCw className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <Textarea
                        value={jsonInput}
                        onChange={(e) => setJsonInput(e.target.value)}
                        className="font-mono text-sm min-h-[300px]"
                        placeholder="Enter JSON array of events..."
                    />

                    <Button
                        onClick={handleSubmit}
                        loading={loading}
                        className="w-full mt-4"
                    >
                        <Upload className="w-4 h-4" />
                        Submit Events
                    </Button>
                </Card>

                {/* Result Section */}
                <Card animate="right">
                    <h2 className="text-lg font-semibold text-white mb-4">Response</h2>

                    {!result && !error && (
                        <div className="flex flex-col items-center justify-center h-[300px] text-gray-500">
                            <Upload className="w-12 h-12 mb-4 opacity-50" />
                            <p>Submit events to see the response</p>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 animate-fade-in">
                            <div className="flex items-center gap-3 text-red-400">
                                <XCircle className="w-5 h-5 flex-shrink-0" />
                                <p className="font-medium">Error</p>
                            </div>
                            <p className="mt-2 text-red-300 text-sm">{error}</p>
                        </div>
                    )}

                    {result && (
                        <div className="space-y-4 animate-fade-in">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-4 rounded-lg bg-factory-500/10 border border-factory-500/30">
                                    <p className="text-factory-400 text-sm font-medium">Accepted</p>
                                    <p className="text-2xl font-bold text-factory-400">{result.accepted}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                                    <p className="text-blue-400 text-sm font-medium">Deduped</p>
                                    <p className="text-2xl font-bold text-blue-400">{result.deduped}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/30">
                                    <p className="text-purple-400 text-sm font-medium">Updated</p>
                                    <p className="text-2xl font-bold text-purple-400">{result.updated}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                                    <p className="text-red-400 text-sm font-medium">Rejected</p>
                                    <p className="text-2xl font-bold text-red-400">{result.rejected}</p>
                                </div>
                            </div>

                            {/* Rejections */}
                            {result.rejections && result.rejections.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="text-sm font-medium text-gray-400">Rejections</h3>
                                    {result.rejections.map((rejection, idx) => (
                                        <div
                                            key={idx}
                                            className="p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-sm"
                                        >
                                            <span className="font-mono text-red-400">{rejection.eventId}</span>
                                            <span className="text-gray-500 mx-2">—</span>
                                            <span className="text-gray-300">{rejection.reason}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Success indicator */}
                            {result.rejected === 0 && result.accepted > 0 && (
                                <div className="flex items-center gap-2 text-factory-400 mt-4">
                                    <CheckCircle className="w-5 h-5" />
                                    <span>All events processed successfully!</span>
                                </div>
                            )}
                        </div>
                    )}
                </Card>
            </div>

            {/* Schema Reference */}
            <Card animate="up" className="opacity-0" style={{ animationDelay: '200ms' }}>
                <h2 className="text-lg font-semibold text-white mb-4">Event Schema</h2>
                <pre className="p-4 rounded-lg bg-dark-200/50 text-sm font-mono text-gray-300 overflow-x-auto">
                    {`{
  "eventId": "string (required)",
  "eventTime": "ISO 8601 timestamp (required)",
  "machineId": "string (required)",
  "factoryId": "string (optional)",
  "lineId": "string (optional)",
  "durationMs": "number >= 0 (required)",
  "defectCount": "number (required, -1 to exclude from stats)"
}`}
                </pre>
            </Card>
        </div>
    );
}
