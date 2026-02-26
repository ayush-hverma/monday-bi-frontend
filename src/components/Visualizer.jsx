import React, { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
} from '@tanstack/react-table';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#e879f9', '#f472b6'];

const Visualizer = ({ content }) => {
    const [showData, setShowData] = useState(false);

    // Extract JSON from markdown code blocks or raw JSON
    const extractJson = (text) => {
        console.log('Visualizer received content length:', text.length);
        const regex = /```json\s*([\s\S]*?)\s*```/g;
        const matches = [...text.matchAll(regex)];

        if (matches.length > 0) {
            for (const match of matches) {
                try {
                    const data = JSON.parse(match[1]);
                    if (data && data.type) return data;
                } catch (e) {
                    console.error('Failed to parse JSON for visualizer:', e);
                }
            }
        }

        // Fallback: check if the whole text is a JSON object (for some edge cases)
        try {
            const trimmed = text.trim();
            if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                const data = JSON.parse(trimmed);
                if (data && data.type) return data;
            }
        } catch (e) { }

        return null;
    };

    const vizData = extractJson(content);
    if (!vizData) {
        console.log('No visualization data found in message.');
        return null;
    }

    const renderChart = () => {
        if (vizData.chartType === 'bar') {
            return (
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={vizData.data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                        <YAxis stroke="#94a3b8" fontSize={12} />
                        <Tooltip
                            contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                            itemStyle={{ color: '#f8fafc' }}
                        />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            );
        }

        if (vizData.chartType === 'pie') {
            return (
                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie
                            data={vizData.data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {vizData.data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                            itemStyle={{ color: '#f8fafc' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            );
        }
        return null;
    };

    const renderTable = () => {
        const data = vizData.data;
        if (!data || data.length === 0) return null;

        const columns = Object.keys(data[0]).map((key) => ({
            accessorKey: key,
            header: key.charAt(0).toUpperCase() + key.slice(1),
        }));

        // Simple table implementation using TanStack Table models
        return (
            <div className="table-wrapper">
                <table className="viz-table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.accessorKey}>{col.header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, i) => (
                            <tr key={i}>
                                {columns.map((col) => (
                                    <td key={col.accessorKey}>{row[col.accessorKey]}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="viz-container">
            {vizData.type === 'chart' && renderChart()}
            {vizData.type === 'table' && renderTable()}

            {vizData.type === 'chart' && (
                <button className="toggle-data" onClick={() => setShowData(!showData)}>
                    {showData ? 'Hide Raw Data' : 'Show Raw Data'}
                </button>
            )}

            {showData && vizData.type === 'chart' && (
                <div className="raw-data-box">
                    {renderTable()}
                </div>
            )}
        </div>
    );
};

export default Visualizer;
