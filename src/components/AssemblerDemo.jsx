import React, { useState, useCallback } from "react";
import { assemble, SAMPLE_PROGRAMS } from "../assembler/miniasm";

const SymbolTableDisplay = ({ symbolTable }) => {
  const entries = Object.entries(symbolTable);
  if (entries.length === 0) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex items-center gap-2">
        <span className="text-blue-400">🗂️</span>
        <h3 className="text-white font-semibold">Symbol Table</h3>
        <span className="ml-auto bg-blue-900/40 text-blue-400 text-xs px-2 py-1 rounded">
          {entries.length} symbols
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-900/50">
              <th className="px-4 py-2 text-left text-gray-400 text-xs font-medium">Symbol (Label)</th>
              <th className="px-4 py-2 text-left text-gray-400 text-xs font-medium">Decimal</th>
              <th className="px-4 py-2 text-left text-gray-400 text-xs font-medium">Hex Address</th>
              <th className="px-4 py-2 text-left text-gray-400 text-xs font-medium">Segment</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(([label, addr], i) => (
              <tr key={label} className={`border-t border-gray-700/50 ${i % 2 === 0 ? "bg-gray-900/20" : ""}`}>
                <td className="px-4 py-2">
                  <span className="text-green-400 font-bold code-font">{label}</span>
                </td>
                <td className="px-4 py-2 text-gray-300 code-font text-sm">{addr}</td>
                <td className="px-4 py-2">
                  <span className="text-yellow-400 code-font text-sm">
                    0x{addr.toString(16).toUpperCase().padStart(4, "0")}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    addr >= 100
                      ? "bg-pink-900/30 text-pink-400"
                      : "bg-blue-900/30 text-blue-400"
                  }`}>
                    {addr >= 100 ? "Data" : "Code"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const IntermediateCodeDisplay = ({ intermediateCode }) => {
  if (!intermediateCode || intermediateCode.length === 0) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">⚙️ Intermediate Code (Pass 1 Output)</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-900/50">
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Line</th>
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Address</th>
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Type</th>
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Instruction</th>
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Operands</th>
              <th className="px-3 py-2 text-left text-gray-400 text-xs">Original</th>
            </tr>
          </thead>
          <tbody>
            {intermediateCode.map((ic, i) => (
              <tr key={i} className={`border-t border-gray-700/50 ${i % 2 === 0 ? "bg-gray-900/20" : ""}`}>
                <td className="px-3 py-2 text-gray-500 text-xs code-font">{ic.lineNum}</td>
                <td className="px-3 py-2 text-yellow-400 text-xs code-font">
                  0x{ic.address.toString(16).toUpperCase().padStart(4, "0")}
                </td>
                <td className="px-3 py-2">
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    ic.type === "data"
                      ? "bg-pink-900/30 text-pink-400"
                      : "bg-blue-900/30 text-blue-400"
                  }`}>
                    {ic.type}
                  </span>
                </td>
                <td className="px-3 py-2 text-purple-400 font-bold code-font text-sm">{ic.instr}</td>
                <td className="px-3 py-2 text-gray-300 code-font text-xs">{ic.operands.join(", ")}</td>
                <td className="px-3 py-2 text-gray-500 text-xs code-font truncate max-w-32">{ic.original}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const MachineCodeDisplay = ({ machineCode }) => {
  if (!machineCode || machineCode.length === 0) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">💾 Machine Code Output (Pass 2)</h3>
      </div>
      <div className="terminal">
        <div className="terminal-header">
          <div className="dot dot-red"></div>
          <div className="dot dot-yellow"></div>
          <div className="dot dot-green"></div>
          <span className="text-gray-400 text-xs ml-2">output.obj</span>
        </div>
        <div className="p-4 space-y-1">
          <div className="grid grid-cols-4 gap-2 text-gray-600 text-xs mb-2 border-b border-gray-800 pb-2">
            <span>ADDRESS</span>
            <span>MACHINE CODE</span>
            <span>TYPE</span>
            <span>SOURCE</span>
          </div>
          {machineCode.map((mc, i) => (
            <div key={i} className="grid grid-cols-4 gap-2 text-xs code-font hover:bg-gray-800/50 rounded px-1">
              <span className="text-yellow-400">0x{mc.address}</span>
              <span className="text-green-300">{mc.instruction}</span>
              <span>
                <span className={`px-1 rounded ${
                  mc.type === "data"
                    ? "text-pink-400 bg-pink-900/20"
                    : "text-blue-400 bg-blue-900/20"
                }`}>
                  {mc.type}
                </span>
              </span>
              <span className="text-gray-500 truncate">{mc.original}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PassLog = ({ log, title, color }) => {
  if (!log || log.length === 0) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">{title}</h3>
      </div>
      <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
        {log.map((entry, i) => (
          <div key={i} className="flex items-start gap-3 text-sm">
            <span className={`text-xs code-font px-2 py-0.5 rounded flex-shrink-0 ${
              entry.type === "label"
                ? "bg-green-900/30 text-green-400"
                : entry.type === "data"
                ? "bg-pink-900/30 text-pink-400"
                : entry.type === "resolve"
                ? "bg-yellow-900/30 text-yellow-400"
                : entry.type === "instruction"
                ? "bg-blue-900/30 text-blue-400"
                : "bg-gray-700 text-gray-400"
            }`}>
              {entry.step}
            </span>
            <span className="text-gray-300 code-font text-xs">{entry.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const AssemblerDemo = ({ sourceCode, setSourceCode }) => {
  const [result, setResult] = useState(null);
  const [isAssembling, setIsAssembling] = useState(false);
  const [activeProgram, setActiveProgram] = useState("basic");
  const [activeResultTab, setActiveResultTab] = useState("symbols");

  const handleAssemble = useCallback(() => {
    setIsAssembling(true);
    setTimeout(() => {
      const output = assemble(sourceCode);
      setResult(output);
      setIsAssembling(false);
      setActiveResultTab("symbols");
    }, 600);
  }, [sourceCode]);

  const loadSample = (key) => {
    setActiveProgram(key);
    setSourceCode(SAMPLE_PROGRAMS[key]);
    setResult(null);
  };

  const syntaxHighlight = (code) => {
    const keywords = ["LOAD", "STORE", "ADD", "JUMP", "HALT", "DATA"];
    const registers = /\bR[0-7]\b/g;

    return code.split("\n").map((line, i) => {
      const commentIdx = line.indexOf(";");
      const codePart = commentIdx >= 0 ? line.substring(0, commentIdx) : line;
      const commentPart = commentIdx >= 0 ? line.substring(commentIdx) : "";

      let parts = codePart;

      return (
        <div key={i} className="leading-6">
          <span className="text-gray-600 select-none text-xs mr-4">
            {String(i + 1).padStart(3, " ")}
          </span>
          {parts.split(/(\b(?:LOAD|STORE|ADD|JUMP|HALT|DATA)\b|R[0-7]|\b\d+\b|\b\w+:)/g).map((part, j) => {
            if (keywords.includes(part)) {
              return <span key={j} className="syntax-highlight-keyword">{part}</span>;
            } else if (/^R[0-7]$/.test(part)) {
              return <span key={j} className="syntax-highlight-register">{part}</span>;
            } else if (/^\d+$/.test(part)) {
              return <span key={j} className="syntax-highlight-number">{part}</span>;
            } else if (/^\w+:$/.test(part)) {
              return <span key={j} className="syntax-highlight-label">{part}</span>;
            }
            return <span key={j}>{part}</span>;
          })}
          {commentPart && (
            <span className="syntax-highlight-comment">{commentPart}</span>
          )}
        </div>
      );
    });
  };

  return (
    <section id="demo" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-green-600/10 border border-green-500/20 rounded-full px-4 py-2 mb-4">
            <span className="text-green-400 text-sm">Task 3</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Live <span className="gradient-text">Assembler Demo</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Interactive assembler demonstration. Write MiniASM code, assemble it,
            and see the symbol table, intermediate code, and machine output.
          </p>
        </div>

        {/* Sample Selector */}
        <div className="flex flex-wrap gap-3 mb-6">
          <span className="text-gray-400 text-sm self-center">Load Sample:</span>
          {[
            { key: "basic", label: "Basic Arithmetic", icon: "➕" },
            { key: "loop", label: "Loop Program", icon: "🔄" },
            { key: "error", label: "Error Demo", icon: "❌" },
          ].map((prog) => (
            <button
              key={prog.key}
              onClick={() => loadSample(prog.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeProgram === prog.key
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              {prog.icon} {prog.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Editor */}
          <div>
            <div className="terminal h-full">
              <div className="terminal-header justify-between">
                <div className="flex items-center gap-2">
                  <div className="dot dot-red"></div>
                  <div className="dot dot-yellow"></div>
                  <div className="dot dot-green"></div>
                  <span className="text-gray-400 text-xs ml-2">program.asm</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-500 text-xs">MiniASM Editor</span>
                </div>
              </div>
              <div className="relative">
                <textarea
                  value={sourceCode}
                  onChange={(e) => {
                    setSourceCode(e.target.value);
                    setResult(null);
                  }}
                  className="w-full bg-transparent text-transparent caret-white p-4 code-font text-sm resize-none outline-none leading-6"
                  style={{ minHeight: "400px", caretColor: "#60a5fa" }}
                  spellCheck={false}
                />
                <pre
                  className="absolute inset-0 p-4 code-font text-sm pointer-events-none leading-6 overflow-hidden"
                  style={{ minHeight: "400px" }}
                >
                  {syntaxHighlight(sourceCode)}
                </pre>
              </div>
            </div>

            <button
              onClick={handleAssemble}
              disabled={isAssembling}
              className={`mt-4 w-full py-4 rounded-xl font-bold text-white text-lg transition-all duration-300 ${
                isAssembling
                  ? "bg-gray-700 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 glow-blue"
              }`}
            >
              {isAssembling ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Assembling...
                </span>
              ) : (
                "⚡ Assemble Program"
              )}
            </button>
          </div>

          {/* Results */}
          {result && (
            <div className="space-y-4 animate-fade-in">
              {/* Status Banner */}
              <div className={`p-4 rounded-xl border ${
                result.errors.length > 0
                  ? "bg-red-900/20 border-red-500/30"
                  : "bg-green-900/20 border-green-500/30"
              }`}>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {result.errors.length > 0 ? "❌" : "✅"}
                  </span>
                  <div>
                    <div className={`font-bold ${result.errors.length > 0 ? "text-red-400" : "text-green-400"}`}>
                      {result.errors.length > 0
                        ? `Assembly Failed — ${result.errors.length} error(s) found`
                        : `Assembly Successful — ${result.machineCode.length} instructions generated`}
                    </div>
                    <div className="text-gray-400 text-xs">
                      Symbols: {Object.keys(result.symbolTable).length} |
                      Intermediate: {result.intermediateCode.length} entries
                    </div>
                  </div>
                </div>
              </div>

              {/* Errors Display */}
              {result.errors.length > 0 && (
                <div className="bg-red-900/10 border border-red-500/20 rounded-xl p-4">
                  <h3 className="text-red-400 font-semibold mb-3">🚨 Errors Found:</h3>
                  <div className="space-y-2">
                    {result.errors.map((err, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm bg-red-900/20 rounded-lg p-2">
                        <span className="text-red-500 font-bold flex-shrink-0">Line {err.line}:</span>
                        <span className="text-red-300 code-font">{err.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Result Tabs */}
              <div>
                <div className="flex gap-1 border-b border-gray-700 mb-4">
                  {[
                    { id: "symbols", label: "Symbol Table" },
                    { id: "intermediate", label: "Intermediate Code" },
                    { id: "machine", label: "Machine Code" },
                    { id: "pass1", label: "Pass 1 Log" },
                    { id: "pass2", label: "Pass 2 Log" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveResultTab(tab.id)}
                      className={`px-3 py-2 text-xs font-medium transition-all ${
                        activeResultTab === tab.id
                          ? "tab-active"
                          : "text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="animate-fade-in">
                  {activeResultTab === "symbols" && (
                    <SymbolTableDisplay symbolTable={result.symbolTable} />
                  )}
                  {activeResultTab === "intermediate" && (
                    <IntermediateCodeDisplay intermediateCode={result.intermediateCode} />
                  )}
                  {activeResultTab === "machine" && (
                    <MachineCodeDisplay machineCode={result.machineCode} />
                  )}
                  {activeResultTab === "pass1" && (
                    <PassLog log={result.pass1Log} title="🔍 Pass 1 Execution Log" color="blue" />
                  )}
                  {activeResultTab === "pass2" && (
                    <PassLog log={result.pass2Log} title="⚡ Pass 2 Execution Log" color="purple" />
                  )}
                </div>
              </div>
            </div>
          )}

          {!result && (
            <div className="flex items-center justify-center h-64 border border-dashed border-gray-700 rounded-xl">
              <div className="text-center">
                <div className="text-5xl mb-4">⚡</div>
                <p className="text-gray-500">Click "Assemble Program" to see results</p>
                <p className="text-gray-600 text-sm mt-1">Symbol table, machine code & more</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AssemblerDemo;
