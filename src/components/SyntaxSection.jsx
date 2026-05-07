import React, { useState } from "react";

const InstructionCard = ({ name, opcode, format, description, example, color }) => (
  <div className={`card-hover bg-gray-800/50 border border-gray-700 rounded-xl p-5 hover:border-${color}-500/50`}>
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 bg-${color}-600/20 border border-${color}-500/30 rounded-lg flex items-center justify-center`}>
          <span className={`text-${color}-400 font-bold code-font text-sm`}>{opcode}</span>
        </div>
        <div>
          <h3 className={`text-${color}-400 font-bold text-lg code-font`}>{name}</h3>
          <span className="text-xs text-gray-500">Opcode: {opcode}</span>
        </div>
      </div>
      <span className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-400 code-font">
        {name === "DATA" ? "Data Stmt" : "Exec Stmt"}
      </span>
    </div>
    <p className="text-gray-400 text-sm mb-3">{description}</p>
    <div className="bg-gray-900 rounded-lg p-3 mb-2">
      <div className="text-xs text-gray-500 mb-1">Format:</div>
      <code className="text-yellow-300 text-sm code-font">{format}</code>
    </div>
    <div className="bg-gray-900/50 rounded-lg p-3">
      <div className="text-xs text-gray-500 mb-1">Example:</div>
      <code className="text-green-300 text-sm code-font">{example}</code>
    </div>
  </div>
);

const SyntaxSection = () => {
  const [activeTab, setActiveTab] = useState("instructions");

  const instructions = [
    {
      name: "LOAD",
      opcode: "01",
      format: "LOAD REG, (ADDR/IMM)",
      description: "Loads a value from memory address or immediate value into a register.",
      example: "LOAD R1, (NUM1)  ; Load value at NUM1 into R1",
      color: "blue",
    },
    {
      name: "STORE",
      opcode: "02",
      format: "STORE REG, (ADDR)",
      description: "Stores the value from a register into a memory address.",
      example: "STORE R1, (RESULT)  ; Store R1 into RESULT",
      color: "purple",
    },
    {
      name: "ADD",
      opcode: "03",
      format: "ADD REG, REG/IMM",
      description: "Adds a register or immediate value to the destination register.",
      example: "ADD R1, R2  ; R1 = R1 + R2",
      color: "green",
    },
    {
      name: "JUMP",
      opcode: "04",
      format: "JUMP (LABEL)",
      description: "Unconditional jump to a label address in the program.",
      example: "JUMP (LOOP)  ; Jump to LOOP label",
      color: "yellow",
    },
    {
      name: "HALT",
      opcode: "05",
      format: "HALT",
      description: "Stops program execution. No operands required.",
      example: "HALT  ; Stop execution",
      color: "red",
    },
    {
      name: "DATA",
      opcode: "00",
      format: "LABEL: DATA VALUE",
      description: "Declares a data variable with an initial integer value.",
      example: "NUM1: DATA 42  ; Declare NUM1 = 42",
      color: "pink",
    },
  ];

  const statementTypes = [
    {
      type: "Data Statements",
      icon: "💾",
      color: "pink",
      description: "Used to declare variables and allocate memory",
      format: "LABEL: DATA VALUE",
      rules: [
        "Must have a label name before DATA keyword",
        "Label must start with a letter or underscore",
        "VALUE must be an integer literal",
        "Stored in the data segment (starting at address 0x0064)",
        "Label is added to Symbol Table with its address",
      ],
      example: `NUM1:   DATA  42\nNUM2:   DATA  100\nRESULT: DATA  0`,
    },
    {
      type: "Executable Statements",
      icon: "⚡",
      color: "blue",
      description: "Instructions that perform operations during execution",
      format: "[LABEL:] INSTRUCTION [OPERANDS]",
      rules: [
        "Optional label before the instruction",
        "Must use one of 5 valid keywords: LOAD, STORE, ADD, JUMP, HALT",
        "Registers named R0–R7 (8 general purpose registers)",
        "Memory addresses enclosed in parentheses (ADDR)",
        "Comments start with semicolon (;)",
      ],
      example: `START:  LOAD  R1, (NUM1)\n        ADD   R1, R2\n        STORE R1, (RESULT)\n        HALT`,
    },
  ];

  return (
    <section id="syntax" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 rounded-full px-4 py-2 mb-4">
            <span className="text-blue-400 text-sm">Task 1</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            MiniASM <span className="gradient-text">Syntax & Language</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Complete syntax definition for the MiniASM assembly language with 5 keywords,
            2 statement types, and parenthesis-based addressing.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-700">
          {["instructions", "statements", "grammar"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-all duration-200 ${
                activeTab === tab
                  ? "tab-active text-blue-400"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {tab === "grammar" ? "BNF Grammar" : tab}
            </button>
          ))}
        </div>

        {activeTab === "instructions" && (
          <div className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {instructions.map((instr) => (
                <InstructionCard key={instr.name} {...instr} />
              ))}
            </div>

            {/* Quick Reference Table */}
            <div className="mt-10 bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-white font-semibold">
                  📋 Quick Reference Table
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-900/50 text-left">
                      <th className="px-4 py-3 text-gray-400 text-sm font-medium">
                        Instruction
                      </th>
                      <th className="px-4 py-3 text-gray-400 text-sm font-medium">
                        Opcode
                      </th>
                      <th className="px-4 py-3 text-gray-400 text-sm font-medium">
                        Type
                      </th>
                      <th className="px-4 py-3 text-gray-400 text-sm font-medium">
                        Operands
                      </th>
                      <th className="px-4 py-3 text-gray-400 text-sm font-medium">
                        Format
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {instructions.map((instr, i) => (
                      <tr
                        key={instr.name}
                        className={`border-t border-gray-700/50 ${
                          i % 2 === 0 ? "bg-gray-900/20" : ""
                        }`}
                      >
                        <td className="px-4 py-3">
                          <span className="text-blue-400 font-bold code-font">
                            {instr.name}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-purple-400 code-font">
                            {instr.opcode}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded text-xs ${
                              instr.name === "DATA"
                                ? "bg-pink-900/30 text-pink-400"
                                : "bg-blue-900/30 text-blue-400"
                            }`}
                          >
                            {instr.name === "DATA" ? "Data" : "Executable"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-sm">
                          {instr.name === "HALT"
                            ? "None"
                            : instr.name === "DATA"
                            ? "1 (VALUE)"
                            : instr.name === "JUMP"
                            ? "1 (LABEL)"
                            : "2 (REG, ADDR/REG)"}
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-yellow-300 text-xs code-font">
                            {instr.format}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "statements" && (
          <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-2 gap-8">
            {statementTypes.map((stmt) => (
              <div
                key={stmt.type}
                className={`bg-gray-800/50 border border-gray-700 rounded-xl p-6 hover:border-${stmt.color}-500/30 transition-all`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{stmt.icon}</span>
                  <div>
                    <h3 className="text-white font-bold text-lg">{stmt.type}</h3>
                    <p className="text-gray-400 text-sm">{stmt.description}</p>
                  </div>
                </div>
                <div className="bg-gray-900 rounded-lg p-3 mb-4">
                  <div className="text-xs text-gray-500 mb-1">General Format:</div>
                  <code className={`text-${stmt.color === "pink" ? "pink" : "blue"}-300 code-font text-sm`}>
                    {stmt.format}
                  </code>
                </div>
                <div className="mb-4">
                  <h4 className="text-gray-300 font-medium mb-2 text-sm">Rules:</h4>
                  <ul className="space-y-2">
                    {stmt.rules.map((rule, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                        <span className="text-green-400 mt-0.5">✓</span>
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="terminal">
                  <div className="terminal-header">
                    <div className="dot dot-red"></div>
                    <div className="dot dot-yellow"></div>
                    <div className="dot dot-green"></div>
                    <span className="text-gray-400 text-xs ml-2">example.asm</span>
                  </div>
                  <pre className="p-4 text-sm text-green-300 code-font overflow-x-auto">
                    {stmt.example}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "grammar" && (
          <div className="animate-fade-in">
            <div className="terminal">
              <div className="terminal-header">
                <div className="dot dot-red"></div>
                <div className="dot dot-yellow"></div>
                <div className="dot dot-green"></div>
                <span className="text-gray-400 text-xs ml-2">miniasm.bnf</span>
              </div>
              <pre className="p-6 text-sm code-font overflow-x-auto leading-relaxed">
                <span className="text-gray-500">{";"} BNF Grammar for MiniASM Language{"\n\n"}</span>
                <span className="text-blue-400">{"<program>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<statement>"}</span>
                <span className="text-white">{" | "}</span>
                <span className="text-yellow-300">{"<program>"}</span>
                <span className="text-white">{" "}</span>
                <span className="text-yellow-300">{"<statement>"}</span>
                {"\n\n"}
                <span className="text-blue-400">{"<statement>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<data-stmt>"}</span>
                <span className="text-white">{" | "}</span>
                <span className="text-yellow-300">{"<exec-stmt>"}</span>
                <span className="text-white">{" | "}</span>
                <span className="text-yellow-300">{"<comment>"}</span>
                {"\n\n"}
                <span className="text-gray-500">{";"} DATA STATEMENTS{"\n"}</span>
                <span className="text-blue-400">{"<data-stmt>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<label>"}</span>
                <span className="text-white">{" 'DATA' "}</span>
                <span className="text-yellow-300">{"<integer>"}</span>
                {"\n\n"}
                <span className="text-gray-500">{";"} EXECUTABLE STATEMENTS{"\n"}</span>
                <span className="text-blue-400">{"<exec-stmt>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"[<label>]"}</span>
                <span className="text-white">{" "}</span>
                <span className="text-yellow-300">{"<instruction>"}</span>
                {"\n\n"}
                <span className="text-blue-400">{"<instruction>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-green-300">{"'LOAD'"}</span>
                <span className="text-white">{" "}</span>
                <span className="text-yellow-300">{"<register>"}</span>
                <span className="text-white">{" ',' "}</span>
                <span className="text-yellow-300">{"'(' <operand> ')'"}</span>
                {"\n"}
                <span className="text-white">{"             | "}</span>
                <span className="text-green-300">{"'STORE'"}</span>
                <span className="text-white">{" "}</span>
                <span className="text-yellow-300">{"<register>"}</span>
                <span className="text-white">{" ',' "}</span>
                <span className="text-yellow-300">{"'(' <address> ')'"}</span>
                {"\n"}
                <span className="text-white">{"             | "}</span>
                <span className="text-green-300">{"'ADD'"}</span>
                <span className="text-white">{" "}</span>
                <span className="text-yellow-300">{"<register>"}</span>
                <span className="text-white">{" ',' "}</span>
                <span className="text-yellow-300">{"<reg-or-imm>"}</span>
                {"\n"}
                <span className="text-white">{"             | "}</span>
                <span className="text-green-300">{"'JUMP'"}</span>
                <span className="text-white">{" '(' "}</span>
                <span className="text-yellow-300">{"<label>"}</span>
                <span className="text-white">{" ')'"}</span>
                {"\n"}
                <span className="text-white">{"             | "}</span>
                <span className="text-green-300">{"'HALT'"}</span>
                {"\n\n"}
                <span className="text-blue-400">{"<register>"}</span>
                <span className="text-white">{" ::= 'R0' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6' | 'R7'"}</span>{"\n"}
                <span className="text-blue-400">{"<label>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<letter>"}</span>
                <span className="text-white">{" {"}</span>
                <span className="text-yellow-300">{"<letter-or-digit>"}</span>
                <span className="text-white">{"} ':'"}</span>{"\n"}
                <span className="text-blue-400">{"<operand>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<label>"}</span>
                <span className="text-white">{" | "}</span>
                <span className="text-yellow-300">{"<integer>"}</span>{"\n"}
                <span className="text-blue-400">{"<reg-or-imm>"}</span>
                <span className="text-white">{" ::= "}</span>
                <span className="text-yellow-300">{"<register>"}</span>
                <span className="text-white">{" | "}</span>
                <span className="text-yellow-300">{"<integer>"}</span>{"\n"}
                <span className="text-blue-400">{"<integer>"}</span>
                <span className="text-white">{" ::= ['-'] "}</span>
                <span className="text-yellow-300">{"<digit>"}</span>
                <span className="text-white">{" {"}</span>
                <span className="text-yellow-300">{"<digit>"}</span>
                <span className="text-white">{"}"}</span>{"\n"}
                <span className="text-blue-400">{"<comment>"}</span>
                <span className="text-white">{" ::= ';' {any character until end of line}"}</span>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SyntaxSection;
