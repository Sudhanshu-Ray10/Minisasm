import React, { useState } from "react";

const ErrorHandling = () => {
  const [activeError, setActiveError] = useState(0);

  const errorTypes = [
    {
      id: 0,
      category: "Undefined Symbol",
      icon: "🔍",
      color: "red",
      severity: "Fatal",
      description: "A label or symbol is used but never defined anywhere in the program.",
      example: {
        bad: `        LOAD R1, (UNKNOWN)  ; ERROR: UNKNOWN not defined\n        JUMP (MISSING)      ; ERROR: MISSING label not found\n        HALT`,
        good: `MYVAR:  DATA 42\n        LOAD R1, (MYVAR)    ; OK: MYVAR is defined\n        HALT`,
      },
      detection: "During Pass 2, when resolving operands, the assembler looks up each symbol in the Symbol Table. If not found → error.",
      phase: "Pass 2",
    },
    {
      id: 1,
      category: "Duplicate Label",
      icon: "📌",
      color: "orange",
      severity: "Fatal",
      description: "The same label name is defined more than once in the program.",
      example: {
        bad: `START:  LOAD R1, (NUM)\nSTART:  ADD  R1, 1     ; ERROR: START already defined\n        HALT\nNUM:    DATA 10`,
        good: `START:  LOAD R1, (NUM)\nLOOP:   ADD  R1, 1     ; OK: Different label names\n        HALT\nNUM:    DATA 10`,
      },
      detection: "During Pass 1, before inserting a label into the Symbol Table, the assembler checks if it already exists.",
      phase: "Pass 1",
    },
    {
      id: 2,
      category: "Unknown Instruction",
      icon: "❓",
      color: "yellow",
      severity: "Fatal",
      description: "An instruction mnemonic is used that is not in the valid instruction set.",
      example: {
        bad: `        MUL R1, R2   ; ERROR: MUL not in instruction set\n        SUB R1, 5   ; ERROR: SUB is unknown\n        HALT`,
        good: `        ADD R1, R2   ; OK: ADD is valid\n        LOAD R1, 5   ; OK: LOAD is valid\n        HALT`,
      },
      detection: "During Pass 1, each instruction token is checked against the Mnemonic Table (MNT). If not found → error.",
      phase: "Pass 1",
    },
    {
      id: 3,
      category: "Invalid Register",
      icon: "🔢",
      color: "purple",
      severity: "Fatal",
      description: "A register operand is not in the valid range R0–R7.",
      example: {
        bad: `        LOAD R9, (NUM)  ; ERROR: R9 doesn't exist\n        ADD  RX, 5     ; ERROR: RX is not valid\n        HALT`,
        good: `        LOAD R0, (NUM)  ; OK: R0-R7 are valid\n        ADD  R7, 5     ; OK: R7 is valid\n        HALT`,
      },
      detection: "During Pass 2, register operands are validated using isValidRegister() which checks against R0–R7.",
      phase: "Pass 2",
    },
    {
      id: 4,
      category: "Missing Operand",
      icon: "⚠️",
      color: "amber",
      severity: "Fatal",
      description: "An instruction requires operands but fewer than expected are provided.",
      example: {
        bad: `        LOAD R1         ; ERROR: LOAD needs 2 operands\n        ADD  R2         ; ERROR: ADD needs 2 operands\n        JUMP            ; ERROR: JUMP needs a label`,
        good: `        LOAD R1, (NUM)  ; OK: 2 operands provided\n        ADD  R2, R3     ; OK: 2 operands provided\n        JUMP (START)    ; OK: label provided`,
      },
      detection: "During Pass 2, operand count is checked per instruction type before processing.",
      phase: "Pass 2",
    },
    {
      id: 5,
      category: "Invalid Label Name",
      icon: "🏷️",
      color: "pink",
      severity: "Fatal",
      description: "A label name doesn't follow naming rules (must start with letter/underscore).",
      example: {
        bad: `123START: DATA 10  ; ERROR: starts with digit\n-VAL:     DATA 5   ; ERROR: starts with hyphen`,
        good: `START123: DATA 10  ; OK: starts with letter\n_VAL:     DATA 5   ; OK: starts with underscore`,
      },
      detection: "During Pass 1, label names are validated using regex: /^[A-Za-z_][A-Za-z0-9_]*$/",
      phase: "Pass 1",
    },
    {
      id: 6,
      category: "Invalid DATA Value",
      icon: "🔢",
      color: "cyan",
      severity: "Fatal",
      description: "DATA statement has a non-numeric or missing value.",
      example: {
        bad: `NUM:  DATA ABC   ; ERROR: ABC is not a number\nVAL:  DATA       ; ERROR: value missing`,
        good: `NUM:  DATA 42    ; OK: integer value\nVAL:  DATA -10   ; OK: negative integer`,
      },
      detection: "During Pass 1, DATA value is checked with isValidNumber() before storing.",
      phase: "Pass 1",
    },
  ];

  const currentError = errorTypes[activeError];

  return (
    <section id="errors" className="py-20 px-4 bg-gray-900/30">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-red-600/10 border border-red-500/20 rounded-full px-4 py-2 mb-4">
            <span className="text-red-400 text-sm">Task 4</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Error <span className="gradient-text">Detection & Handling</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Comprehensive error detection in MiniASM assembler — from undefined symbols
            to invalid syntax, each error is caught and clearly reported.
          </p>
        </div>

        {/* Error Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="bg-red-900/20 border border-red-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-red-400">7</div>
            <div className="text-gray-400 text-sm">Error Categories</div>
          </div>
          <div className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-blue-400">2</div>
            <div className="text-gray-400 text-sm">Detection Phases</div>
          </div>
          <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-yellow-400">All</div>
            <div className="text-gray-400 text-sm">Errors = Fatal</div>
          </div>
          <div className="bg-green-900/20 border border-green-500/20 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-green-400">Line#</div>
            <div className="text-gray-400 text-sm">Reported with Line</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Error List */}
          <div className="space-y-2">
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-4">
              Error Categories
            </h3>
            {errorTypes.map((err) => (
              <button
                key={err.id}
                onClick={() => setActiveError(err.id)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${
                  activeError === err.id
                    ? "bg-gray-800 border border-gray-600"
                    : "bg-gray-800/30 border border-gray-800 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{err.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm truncate">{err.category}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded bg-${err.phase === "Pass 1" ? "blue" : "purple"}-900/40 text-${err.phase === "Pass 1" ? "blue" : "purple"}-400`}>
                        {err.phase}
                      </span>
                      <span className="text-xs text-red-400">{err.severity}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Error Detail */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{currentError.icon}</span>
                <div>
                  <h3 className="text-white font-bold text-xl">{currentError.category}</h3>
                  <div className="flex gap-2 mt-1">
                    <span className={`px-2 py-0.5 text-xs rounded ${
                      currentError.phase === "Pass 1"
                        ? "bg-blue-900/40 text-blue-400"
                        : "bg-purple-900/40 text-purple-400"
                    }`}>
                      Detected in {currentError.phase}
                    </span>
                    <span className="px-2 py-0.5 text-xs rounded bg-red-900/40 text-red-400">
                      {currentError.severity}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-gray-300 mb-6">{currentError.description}</p>

              <div className="mb-4">
                <h4 className="text-gray-400 text-sm font-medium mb-2">🔍 How It's Detected:</h4>
                <p className="text-gray-300 text-sm bg-gray-900/50 rounded-lg p-3">
                  {currentError.detection}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bad Example */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-red-400">❌</span>
                    <span className="text-red-400 text-sm font-medium">Incorrect Code</span>
                  </div>
                  <div className="terminal">
                    <div className="terminal-header">
                      <div className="dot dot-red"></div>
                      <div className="dot dot-yellow"></div>
                      <div className="dot dot-green"></div>
                      <span className="text-gray-400 text-xs ml-2">error.asm</span>
                    </div>
                    <pre className="p-3 text-sm code-font text-red-300 leading-6">
                      {currentError.example.bad}
                    </pre>
                  </div>
                </div>

                {/* Good Example */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-green-400">✅</span>
                    <span className="text-green-400 text-sm font-medium">Correct Code</span>
                  </div>
                  <div className="terminal">
                    <div className="terminal-header">
                      <div className="dot dot-red"></div>
                      <div className="dot dot-yellow"></div>
                      <div className="dot dot-green"></div>
                      <span className="text-gray-400 text-xs ml-2">correct.asm</span>
                    </div>
                    <pre className="p-3 text-sm code-font text-green-300 leading-6">
                      {currentError.example.good}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Flow */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <h4 className="text-white font-semibold mb-4">Error Reporting Flow</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { step: "Parse Line", color: "blue" },
                  { step: "→", arrow: true },
                  { step: "Validate Tokens", color: "purple" },
                  { step: "→", arrow: true },
                  { step: "Error Detected", color: "red" },
                  { step: "→", arrow: true },
                  { step: "Log Error(line, msg)", color: "yellow" },
                  { step: "→", arrow: true },
                  { step: "Continue Parsing", color: "green" },
                  { step: "→", arrow: true },
                  { step: "Report All Errors", color: "orange" },
                ].map((s, i) =>
                  s.arrow ? (
                    <span key={i} className="text-gray-600">▶</span>
                  ) : (
                    <span
                      key={i}
                      className={`px-3 py-1 rounded-lg text-xs font-medium bg-${s.color}-900/30 text-${s.color}-400 border border-${s.color}-500/20`}
                    >
                      {s.step}
                    </span>
                  )
                )}
              </div>
              <p className="text-gray-500 text-xs mt-3">
                * The assembler continues after finding an error to detect as many errors as possible in one run.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ErrorHandling;
