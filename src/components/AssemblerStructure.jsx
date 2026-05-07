import React, { useState } from "react";

const PassCard = ({ pass, steps, color, icon }) => (
  <div className={`bg-gray-800/50 border border-gray-700 rounded-xl p-6 hover:border-${color}-500/30 transition-all card-hover`}>
    <div className="flex items-center gap-3 mb-6">
      <div className={`w-12 h-12 bg-${color}-600/20 border border-${color}-500/30 rounded-xl flex items-center justify-center text-2xl`}>
        {icon}
      </div>
      <div>
        <h3 className={`text-${color}-400 font-bold text-xl`}>{pass}</h3>
        <p className="text-gray-500 text-sm">{steps.length} steps</p>
      </div>
    </div>
    <div className="space-y-3">
      {steps.map((step, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className={`w-7 h-7 bg-${color}-600/20 border border-${color}-500/40 rounded-full flex items-center justify-center flex-shrink-0`}>
              <span className={`text-${color}-400 text-xs font-bold`}>{i + 1}</span>
            </div>
            {i < steps.length - 1 && (
              <div className="step-connector mt-1"></div>
            )}
          </div>
          <div className="pb-3">
            <h4 className="text-white font-medium text-sm">{step.title}</h4>
            <p className="text-gray-400 text-xs mt-1">{step.desc}</p>
            {step.code && (
              <code className="text-yellow-300 text-xs code-font mt-1 block">{step.code}</code>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AssemblerStructure = () => {
  const [showFlowchart, setShowFlowchart] = useState(false);

  const pass1Steps = [
    {
      title: "Read Source Line",
      desc: "Read each line from the source program sequentially",
      code: 'getline(inFile, line)',
    },
    {
      title: "Strip Comments & Whitespace",
      desc: "Remove everything after ';' and trim whitespace",
      code: 'line = line.substr(0, line.find(";"))',
    },
    {
      title: "Tokenize the Line",
      desc: "Split by spaces and commas into tokens array",
      code: 'tokens = split(line, " ,\\t")',
    },
    {
      title: "Detect & Process Labels",
      desc: "If token ends with ':', extract label name, validate it",
      code: 'if(token.back()==":") → symbol_table[label]=LC',
    },
    {
      title: "Identify Statement Type",
      desc: "Check if DATA or executable instruction",
      code: 'if(instr=="DATA") → data segment',
    },
    {
      title: "Update Location Counter",
      desc: "Increment LC for executable instructions",
      code: "LC++  // Each instruction = 1 word",
    },
    {
      title: "Generate Intermediate Code",
      desc: "Store {LC, instr, operands} for Pass 2",
      code: "ic.push_back({lc, instr, ops})",
    },
  ];

  const pass2Steps = [
    {
      title: "Read Intermediate Code Entry",
      desc: "Process each entry generated in Pass 1",
      code: "for(auto& entry : intermediate_code)",
    },
    {
      title: "Lookup Instruction Opcode",
      desc: "Map instruction mnemonic to binary opcode",
      code: 'opcode = mnt[entry.instr]  // "LOAD" → "01"',
    },
    {
      title: "Resolve Symbol References",
      desc: "Replace label names with actual addresses from Symbol Table",
      code: 'addr = symbol_table["LOOP"] → 0x0003',
    },
    {
      title: "Validate Operands",
      desc: "Check register names, address ranges, operand count",
      code: 'isValidReg(reg) && isValidAddr(addr)',
    },
    {
      title: "Generate Machine Code",
      desc: "Produce final binary/hex instruction word",
      code: 'output: "01 R1 0064"  // LOAD R1, NUM1',
    },
    {
      title: "Write Object Code",
      desc: "Output assembled instructions to object file",
      code: "outFile << hex << machine_code",
    },
  ];

  const dataStructures = [
    {
      name: "Symbol Table",
      icon: "🗂️",
      color: "blue",
      desc: "Maps label names to their memory addresses",
      fields: ["Key: Label Name (string)", "Value: Memory Address (int)", "Built during Pass 1", "Used during Pass 2 for resolution"],
    },
    {
      name: "Mnemonic Table (MNT)",
      icon: "📖",
      color: "purple",
      desc: "Maps instruction keywords to opcodes",
      fields: ["Key: Mnemonic (string)", "Value: Opcode (string)", "Predefined before assembly", "LOAD→01, STORE→02, ADD→03..."],
    },
    {
      name: "Intermediate Code",
      icon: "⚙️",
      color: "green",
      desc: "Output of Pass 1, input to Pass 2",
      fields: ["Line Number", "Location Counter Value", "Instruction Mnemonic", "Operand List (may have unresolved symbols)"],
    },
    {
      name: "Location Counter (LC)",
      icon: "📍",
      color: "yellow",
      desc: "Tracks current instruction address",
      fields: ["Starts at 0x0000", "Increments by 1 per instruction", "Used to assign label addresses", "Separate for data/code segments"],
    },
  ];

  return (
    <section id="structure" className="py-20 px-4 bg-gray-900/30">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-600/10 border border-purple-500/20 rounded-full px-4 py-2 mb-4">
            <span className="text-purple-400 text-sm">Task 2</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Assembler <span className="gradient-text">Structure & Passes</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Two-pass assembler design with detailed explanation of each step,
            data structures, and the role of each component.
          </p>
        </div>

        {/* Overview Banner */}
        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/20 rounded-2xl p-6 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400 mb-1">2</div>
              <div className="text-gray-400 text-sm">Assembly Passes</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-400 mb-1">4</div>
              <div className="text-gray-400 text-sm">Core Data Structures</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-400 mb-1">13</div>
              <div className="text-gray-400 text-sm">Processing Steps</div>
            </div>
          </div>
        </div>

        {/* Two Pass Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <PassCard
            pass="Pass 1 — Symbol Collection"
            steps={pass1Steps}
            color="blue"
            icon="🔍"
          />
          <PassCard
            pass="Pass 2 — Code Generation"
            steps={pass2Steps}
            color="purple"
            icon="⚡"
          />
        </div>

        {/* Data Structures */}
        <h3 className="text-2xl font-bold text-white mb-6">
          Core Data Structures
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {dataStructures.map((ds) => (
            <div
              key={ds.name}
              className={`card-hover bg-gray-800/50 border border-gray-700 rounded-xl p-5 hover:border-${ds.color}-500/30`}
            >
              <div className="text-3xl mb-3">{ds.icon}</div>
              <h4 className={`text-${ds.color}-400 font-bold mb-2`}>{ds.name}</h4>
              <p className="text-gray-400 text-xs mb-3">{ds.desc}</p>
              <ul className="space-y-1">
                {ds.fields.map((f, i) => (
                  <li key={i} className="text-gray-500 text-xs flex items-start gap-1">
                    <span className="text-gray-600 mt-0.5">▸</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Flowchart Toggle */}
        <button
          onClick={() => setShowFlowchart(!showFlowchart)}
          className="mb-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all"
        >
          {showFlowchart ? "Hide" : "Show"} Assembler Flow Diagram
        </button>

        {showFlowchart && (
          <div className="animate-fade-in bg-gray-800/50 border border-gray-700 rounded-xl p-8">
            <h3 className="text-white font-bold text-xl mb-6 text-center">
              Two-Pass Assembler Flow
            </h3>
            <div className="flex flex-col items-center gap-2">
              {[
                { label: "Source Program (.asm)", color: "bg-gray-700", text: "text-white" },
                { label: "↓", color: "bg-transparent", text: "text-gray-400", arrow: true },
                { label: "PASS 1: Lexical & Syntactic Analysis\nBuild Symbol Table + Intermediate Code", color: "bg-blue-900/50 border border-blue-500/30", text: "text-blue-300" },
                { label: "↓ Symbol Table + Intermediate Code", color: "bg-transparent", text: "text-gray-400", arrow: true },
                { label: "PASS 2: Code Generation\nResolve Symbols + Generate Machine Code", color: "bg-purple-900/50 border border-purple-500/30", text: "text-purple-300" },
                { label: "↓", color: "bg-transparent", text: "text-gray-400", arrow: true },
                { label: "Object File / Machine Code Output", color: "bg-green-900/50 border border-green-500/30", text: "text-green-300" },
              ].map((item, i) => (
                <div key={i} className={`${item.arrow ? "" : "w-full max-w-lg"}`}>
                  {item.arrow ? (
                    <div className="text-center text-gray-400 code-font text-sm py-1">{item.label}</div>
                  ) : (
                    <div className={`${item.color} rounded-xl p-4 text-center`}>
                      <pre className={`${item.text} font-medium code-font text-sm`}>{item.label}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AssemblerStructure;
