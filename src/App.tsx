import React, { useState, useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';
import {
    Layout, Type, Palette, MousePointer2, Code,
    Share, BoxSelect, Sparkles, Layers,
    Maximize2, Minimize2, ChevronDown, ChevronRight
} from 'lucide-react';

// --- COMPLEX INITIAL DATA (Landing Page) ---
const INITIAL_CODE = `<div className="min-h-screen bg-gray-900 font-sans text-white">
  {/* Header */}
  <header className="flex items-center justify-between px-8 py-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
        <span className="font-bold text-lg">A</span>
      </div>
      <span className="font-bold text-xl tracking-tight">AI Builder</span>
    </div>
    <div className="flex gap-6 text-sm font-medium text-gray-400">
      <span className="hover:text-white cursor-pointer transition-colors">Features</span>
      <span className="hover:text-white cursor-pointer transition-colors">Pricing</span>
      <span className="hover:text-white cursor-pointer transition-colors">Docs</span>
    </div>
    <button className="px-5 py-2 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-all transform hover:scale-105">
      Get Started
    </button>
  </header>

  {/* Hero Section */}
  <section className="px-6 py-24 max-w-6xl mx-auto flex flex-col items-center text-center">
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-800 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8">
      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
      v2.0 Now Available
    </div>
    
    <h1 className="text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent max-w-4xl leading-tight">
      Build beautiful interfaces at the speed of thought.
    </h1>
    
    <p className="text-xl text-gray-400 mb-10 max-w-2xl leading-relaxed">
      The first visual editor powered by machine learning that understands your component structure and suggests the perfect styles.
    </p>
    
    <div className="flex gap-4">
      <button className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl text-lg hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all">
        Start Building Free
      </button>
      <button className="px-8 py-4 bg-gray-800 text-white font-bold rounded-xl text-lg hover:bg-gray-700 border border-gray-700 transition-all flex items-center gap-2">
        <span className="text-gray-400">▶</span> Watch Demo
      </button>
    </div>
  </section>

  {/* Features Grid */}
  <section className="px-6 py-20 bg-gray-800/30 border-y border-gray-800">
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-12 text-center">Why choose us?</h2>
      
      <div className="grid grid-cols-3 gap-8">
        {/* Card 1 */}
        <div className="p-8 bg-gray-900 rounded-2xl border border-gray-800 hover:border-blue-500/50 transition-colors group">
          <div className="w-12 h-12 bg-blue-900/20 rounded-xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🚀</div>
          <h3 className="text-xl font-bold mb-3">Lightning Fast</h3>
          <p className="text-gray-400 leading-relaxed">Optimized performance with optimistic UI updates ensures zero lag while editing.</p>
        </div>

        {/* Card 2 */}
        <div className="p-8 bg-gray-900 rounded-2xl border border-gray-800 hover:border-purple-500/50 transition-colors group">
          <div className="w-12 h-12 bg-purple-900/20 rounded-xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🧠</div>
          <h3 className="text-xl font-bold mb-3">AI Powered</h3>
          <p className="text-gray-400 leading-relaxed">Our ML models analyze your DOM structure to provide context-aware suggestions.</p>
        </div>

        {/* Card 3 */}
        <div className="p-8 bg-gray-900 rounded-2xl border border-gray-800 hover:border-green-500/50 transition-colors group">
          <div className="w-12 h-12 bg-green-900/20 rounded-xl flex items-center justify-center mb-6 text-2xl group-hover:scale-110 transition-transform">🎨</div>
          <h3 className="text-xl font-bold mb-3">Pixel Perfect</h3>
          <p className="text-gray-400 leading-relaxed">Generated code is clean, semantic, and uses standard Tailwind classes.</p>
        </div>
      </div>
    </div>
  </section>
</div>`;

interface Prediction {
    label: string;
    confidence: number;
    classes: string[];
    probabilities: number[];
}

interface ComponentNode {
    id: string;
    tag: string;
    className: string;
    text: string;
    children?: ComponentNode[];
    ml_prediction?: Prediction;
}

function App() {
    const [code, setCode] = useState(INITIAL_CODE);
    const [components, setComponents] = useState<ComponentNode[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [showCode, setShowCode] = useState(false);

    // --- API ---
    const analyzeCode = async (codeToAnalyze = code) => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: codeToAnalyze })
            });
            const data = await res.json();
            if (data.components) {
                setComponents(data.components);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        analyzeCode(INITIAL_CODE);
    }, []);

    // Update via API
    const updateNodeClass = async (id: string, newClass: string) => {
        try {
            // Optimistic Update Locally
            const updateTree = (nodes: ComponentNode[]): ComponentNode[] => {
                return nodes.map(node => {
                    if (node.id === id) return { ...node, className: newClass };
                    if (node.children) return { ...node, children: updateTree(node.children) };
                    return node;
                });
            };
            setComponents(prev => updateTree(prev));

            // Server Update
            const res = await fetch('http://localhost:3001/api/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, nodeId: id, newClassName: newClass })
            });
            const data = await res.json();
            if (data.code) {
                setCode(data.code);
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Helper to modify classes smart
    const handleClassUpdate = (type: string, value: string) => {
        if (!selectedNode) return;
        const merged = twMerge(selectedNode.className, value);
        updateNodeClass(selectedNode.id, merged);
    };

    // Find selected node in tree
    const findNode = (nodes: ComponentNode[], id: string): ComponentNode | null => {
        for (const node of nodes) {
            if (node.id === id) return node;
            if (node.children) {
                const found = findNode(node.children, id);
                if (found) return found;
            }
        }
        return null;
    };

    const selectedNode = selectedId ? findNode(components, selectedId) : null;

    // --- RECURSIVE COMPONENT ---
    const CanvasNode = ({ node }: { node: ComponentNode }) => {
        const isSelected = selectedId === node.id;
        const isHovered = hoveredId === node.id;

        const handleClick = (e: React.MouseEvent) => {
            e.stopPropagation();
            setSelectedId(node.id);
        };

        const TagName = node.tag as keyof JSX.IntrinsicElements;

        if (!['div', 'button', 'p', 'span', 'h1', 'h2', 'h3', 'input', 'label', 'section', 'header', 'footer'].includes(node.tag)) {
            return null;
        }

        return (
            <TagName
                className={clsx(
                    node.className,
                    "relative transition-all duration-200 cursor-default",
                    isSelected && "ring-2 ring-blue-500 ring-offset-2 z-20",
                    isHovered && !isSelected && "after:absolute after:inset-0 after:ring-1 after:ring-blue-400 after:ring-dashed after:pointer-events-none z-10"
                )}
                onClick={handleClick}
                onMouseEnter={(e) => { e.stopPropagation(); setHoveredId(node.id); }}
                onMouseLeave={(e) => { e.stopPropagation(); setHoveredId(null); }}
            >
                {isHovered && !isSelected && (
                    <div className="absolute -top-6 left-0 bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded shadow-lg z-50 pointer-events-none uppercase tracking-wider font-bold flex items-center gap-1">
                        <BoxSelect size={10} /> {node.tag}
                    </div>
                )}

                {node.text && <span className="outline-none">{node.text}</span>}

                {node.children?.map(child => (
                    <CanvasNode key={child.id} node={child} />
                ))}
            </TagName>
        );
    };

    return (
        <div className="h-screen w-full flex bg-[#121212] text-white font-sans overflow-hidden">

            {/* LEFT: CANVAS */}
            <div className="flex-1 flex flex-col relative bg-[#1e1e1e]">
                <div className="h-14 bg-[#252525] border-b border-[#333] flex items-center px-4 justify-between shadow-sm z-30">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20">
                            <Sparkles size={16} className="text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-gray-200 text-sm">AI Visual Editor</span>
                            <span className="text-[10px] text-gray-500">v2.0 Pro</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => analyzeCode()}
                            className="flex items-center gap-2 text-xs bg-[#333] hover:bg-[#444] text-gray-300 px-3 py-1.5 rounded transition"
                        >
                            {loading ? <span className="animate-spin">⌛</span> : <MousePointer2 size={12} />}
                            AI Scan
                        </button>
                        <button
                            onClick={() => setShowCode(!showCode)}
                            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded border transition ${showCode ? 'bg-blue-900/30 text-blue-400 border-blue-800' : 'bg-transparent text-gray-400 border-gray-600 hover:border-gray-500'}`}
                        >
                            <Code size={12} />
                            Source
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-8 flex justify-center relative bg-grid-pattern">
                    <div className="w-full max-w-5xl shadow-2xl shadow-black bg-gray-900 min-h-full">
                        {components.map(root => (
                            <CanvasNode key={root.id} node={root} />
                        ))}
                    </div>
                </div>

                {showCode && (
                    <div className="absolute top-14 right-0 bottom-0 w-1/3 bg-[#1e1e1e] border-l border-[#333] p-4 shadow-2xl z-40 animate-slide-in">
                        <textarea
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="w-full h-full bg-[#121212] text-green-400 font-mono text-xs p-4 rounded border border-[#333] focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
                            spellCheck={false}
                        />
                    </div>
                )}
            </div>

            {/* RIGHT: INSPECTOR */}
            <div className="w-80 bg-[#181818] border-l border-[#252525] flex flex-col shadow-xl z-30">
                {selectedNode ? (
                    <>
                        <div className="p-5 border-b border-[#252525]">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="font-bold text-sm text-gray-200 capitalize flex items-center gap-2">
                                    <Layers size={14} className="text-blue-500" />
                                    {selectedNode.tag}
                                </h2>
                                <span className="text-[10px] bg-[#252525] px-2 py-0.5 rounded text-gray-500 font-mono tracking-tight">{selectedNode.id}</span>
                            </div>

                            {selectedNode.ml_prediction && (
                                <div className="mt-4 p-3 bg-gradient-to-br from-[#202020] to-[#252525] rounded-lg border border-[#333] group hover:border-[#444] transition-colors relative overflow-hidden">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                            <Sparkles size={10} /> AI Insight
                                        </span>
                                        <span className="text-[10px] text-gray-400">{(selectedNode.ml_prediction.confidence * 100).toFixed(0)}%</span>
                                    </div>
                                    <p className="text-xs text-gray-300 leading-relaxed">
                                        Detected: <strong className="text-white capitalize">{selectedNode.ml_prediction.label}</strong>
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            <div className="p-5 space-y-8">

                                {/* 0. FLEX LAYOUT */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-gray-500 border-b border-[#2a2a2a] pb-2">
                                        <BoxSelect size={12} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Flexbox</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => handleClassUpdate('flex', 'flex')}
                                            className={`text-[10px] py-1 bg-[#202020] border border-[#333] rounded hover:border-gray-500 ${selectedNode.className.includes('flex') && !selectedNode.className.includes('flex-col') ? 'border-blue-500 text-blue-500' : ''}`}
                                        >
                                            Row
                                        </button>
                                        <button
                                            onClick={() => handleClassUpdate('flex', 'flex flex-col')}
                                            className={`text-[10px] py-1 bg-[#202020] border border-[#333] rounded hover:border-gray-500 ${selectedNode.className.includes('flex-col') ? 'border-blue-500 text-blue-500' : ''}`}
                                        >
                                            Column
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1">
                                        {['justify-start', 'justify-center', 'justify-between'].map(j => (
                                            <button key={j} onClick={() => handleClassUpdate('justify', j)} className="p-1 hover:bg-[#333] rounded flex justify-center border border-transparent hover:border-[#444]" title={j}>
                                                <div className={`w-3 h-2 border-gray-500 flex gap-0.5 ${j === 'justify-between' ? 'justify-between' : j === 'justify-center' ? 'justify-center' : 'justify-start'}`}>
                                                    <div className="w-0.5 h-full bg-gray-500"></div><div className="w-0.5 h-full bg-gray-500"></div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                    <div className="grid grid-cols-3 gap-1">
                                        {['items-start', 'items-center', 'items-end'].map(a => (
                                            <button key={a} onClick={() => handleClassUpdate('items', a)} className="p-1 hover:bg-[#333] rounded flex justify-center border border-transparent hover:border-[#444]" title={a}>
                                                <div className={`w-3 h-3 border border-gray-600 rounded-sm flex gap-0.5 ${a === 'items-center' ? 'items-center' : a === 'items-end' ? 'items-end' : 'items-start'}`}>
                                                    <div className="w-0.5 h-1.5 bg-gray-400"></div><div className="w-0.5 h-2 bg-gray-400"></div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="space-y-1 pt-2">
                                        <label className="text-[10px] text-gray-400">Gap</label>
                                        <div className="flex gap-1 overflow-x-auto pb-1">
                                            {['0', '2', '4', '6', '8', '12'].map(val => (
                                                <button key={val} onClick={() => handleClassUpdate('gap', `gap-${val}`)}
                                                    className={`px-2 py-0.5 text-[10px] rounded bg-[#202020] border border-[#333] min-w-[24px] ${selectedNode.className.includes('gap-' + val) ? 'text-blue-500 border-blue-500' : ''}`}>
                                                    {val}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* 1. SPACING */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-gray-500 border-b border-[#2a2a2a] pb-2">
                                        <Layout size={12} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Spacing</span>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] text-gray-400">Padding</label>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-gray-500 w-4">Px</span>
                                            <input type="range" min="0" max="12" step="1" className="w-full h-1 bg-[#333] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                                onChange={(e) => handleClassUpdate('px', `px-${e.target.value}`)}
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-gray-500 w-4">Py</span>
                                            <input type="range" min="0" max="12" step="1" className="w-full h-1 bg-[#333] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                                onChange={(e) => handleClassUpdate('py', `py-${e.target.value}`)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* 2. TYPOGRAPHY */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-gray-500 border-b border-[#2a2a2a] pb-2">
                                        <Type size={12} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Typography</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] text-gray-400">Size</label>
                                            <select
                                                className="w-full bg-[#202020] text-gray-300 text-xs p-1.5 rounded border border-[#333] outline-none"
                                                onChange={(e) => handleClassUpdate('text', e.target.value)}
                                            >
                                                <option value="text-sm">Small</option>
                                                <option value="text-base">Base</option>
                                                <option value="text-lg">Large</option>
                                                <option value="text-xl">XL</option>
                                                <option value="text-6xl">Display</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] text-gray-400">Weight</label>
                                            <select
                                                className="w-full bg-[#202020] text-gray-300 text-xs p-1.5 rounded border border-[#333] outline-none"
                                                onChange={(e) => handleClassUpdate('font', e.target.value)}
                                            >
                                                <option value="font-normal">Normal</option>
                                                <option value="font-medium">Medium</option>
                                                <option value="font-bold">Bold</option>
                                                <option value="font-extrabold">Black</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. STYLE */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-gray-500 border-b border-[#2a2a2a] pb-2">
                                        <Palette size={12} />
                                        <span className="text-xs font-bold uppercase tracking-widest">Style</span>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] text-gray-400 block">Border</label>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleClassUpdate('border', 'border border-gray-700')} className="flex-1 py-1 text-[10px] bg-[#202020] border border-[#333] rounded hover:border-gray-500">Add Border</button>
                                            <button onClick={() => handleClassUpdate('rounded', 'rounded-full')} className="flex-1 py-1 text-[10px] bg-[#202020] border border-[#333] rounded hover:border-gray-500">Cirlce</button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] text-gray-400 block">Fill</label>
                                        <div className="grid grid-cols-6 gap-2">
                                            {[
                                                { c: 'bg-transparent', hex: '#333', border: true },
                                                { c: 'bg-white', hex: '#fff' },
                                                { c: 'bg-gray-800', hex: '#1f2937' },
                                                { c: 'bg-gray-900', hex: '#111' },
                                                { c: 'bg-blue-600', hex: '#2563eb' },
                                                { c: 'bg-purple-600', hex: '#9333ea' },
                                                { c: 'bg-green-600', hex: '#16a34a' },
                                                { c: 'bg-red-500', hex: '#ef4444' },
                                            ].map((item, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleClassUpdate('bg', item.c)}
                                                    className="w-6 h-6 rounded-md hover:scale-110 transition-transform relative group"
                                                    style={{ backgroundColor: item.hex, border: item.border ? '1px dashed #666' : 'none' }}
                                                    title={item.c}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-[#252525] bg-[#1a1a1a]">
                            <input
                                type="text"
                                className="w-full bg-[#0d0d0d] border border-[#333] rounded px-3 py-2 text-xs font-mono text-green-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                value={selectedNode.className}
                                onChange={(e) => updateNodeClass(selectedNode.id, e.target.value)}
                            />
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-40">
                        <div className="w-20 h-20 bg-[#252525] rounded-full mb-4 flex items-center justify-center text-3xl animate-pulse shadow-inner">
                            <MousePointer2 size={32} className="text-gray-500" />
                        </div>
                        <p className="text-gray-400 font-medium text-sm">Select Layer</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
