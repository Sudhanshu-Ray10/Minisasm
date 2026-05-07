import React, { useState } from "react";

const CppCode = ({ sourceCode }) => {
  const [copied, setCopied] = useState(false);
  const [activeFile, setActiveFile] = useState("main");

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cppSourceCodeLines = sourceCode
    ? sourceCode
        .split("\n")
        .map(line => `        "${line.replace(/"/g, '\\"')}"`)
        .join(",\n")
    : "";

  const cppCode = `// ============================================================
// MiniASM - Two-Pass Assembler in C++
// Language: MiniASM (5 instructions, 2 statement types)
// Instructions: LOAD, STORE, ADD, JUMP, HALT, DATA
// ============================================================

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <map>
#include <algorithm>
#include <iomanip>
#include <regex>
using namespace std;

// ============================================================
// DATA STRUCTURES
// ============================================================

struct IntermediateEntry {
    int lineNum;
    int address;
    string type;         // "data" or "executable"
    string instruction;
    vector<string> operands;
    string original;
    string label;
};

struct MachineEntry {
    string address;
    string instruction;
    string type;
    string original;
    int lineNum;
};

struct AssemblerError {
    int line;
    string message;
};


// Mnemonic Table: instruction → opcode
map<string, string> MNT = {
    {"LOAD",  "01"},
    {"STORE", "02"},
    {"ADD",   "03"},
    {"JUMP",  "04"},
    {"HALT",  "05"},
    {"DATA",  "00"}
};

// Symbol Table: built during Pass 1
map<string, int> symbolTable;

// Valid Registers: R0 - R7
vector<string> validRegisters = {"R0","R1","R2","R3","R4","R5","R6","R7"};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

string toUpper(string s) {
    transform(s.begin(), s.end(), s.begin(), ::toupper);
    return s;
}

string trim(const string& s) {
    size_t start = s.find_first_not_of(" \\t\\r\\n");
    size_t end   = s.find_last_not_of(" \\t\\r\\n");
    if (start == string::npos) return "";
    return s.substr(start, end - start + 1);
}

vector<string> tokenize(const string& line) {
    vector<string> tokens;
    stringstream ss(line);
    string token;
    while (ss >> token) {
        // Remove commas
        token.erase(remove(token.begin(), token.end(), ','), token.end());
        if (!token.empty()) tokens.push_back(token);
    }
    return tokens;
}

bool isValidRegister(const string& reg) {
    string r = toUpper(reg);
    return find(validRegisters.begin(), validRegisters.end(), r) != validRegisters.end();
}

bool isValidNumber(const string& s) {
    if (s.empty()) return false;
    size_t start = (s[0] == '-') ? 1 : 0;
    for (size_t i = start; i < s.size(); i++)
        if (!isdigit(s[i])) return false;
    return start < s.size();
}

bool isValidLabel(const string& label) {
    if (label.empty()) return false;
    if (!isalpha(label[0]) && label[0] != '_') return false;
    for (char c : label)
        if (!isalnum(c) && c != '_') return false;
    return true;
}

string intToHex(int val, int width = 4) {
    stringstream ss;
    ss << uppercase << hex << setw(width) << setfill('0') << val;
    return ss.str();
}

string removeParens(string s) {
    s.erase(remove(s.begin(), s.end(), '('), s.end());
    s.erase(remove(s.begin(), s.end(), ')'), s.end());
    return s;
}

// ============================================================
// PASS 1: Build Symbol Table + Generate Intermediate Code
// ============================================================

bool pass1(
    const vector<string>& sourceLines,
    vector<IntermediateEntry>& intermediateCode,
    map<string, int>& symTable,
    vector<AssemblerError>& errors)
{
    int locationCounter = 0;
    int dataCounter = 100;  // Data segment starts at 0x0064

    cout << "\\n========== PASS 1: Symbol Collection ==========\\n";
    cout << left << setw(6) << "Line" << setw(8) << "LC" << setw(16) << "Label"
         << setw(12) << "Instruction" << "Operands\\n";
    cout << string(60, '-') << "\\n";

    for (int i = 0; i < (int)sourceLines.size(); i++) {
        int lineNum = i + 1;
        string line = sourceLines[i];

        // Remove comment
        size_t cmtPos = line.find(';');
        if (cmtPos != string::npos) line = line.substr(0, cmtPos);
        line = trim(line);
        if (line.empty()) continue;

        vector<string> tokens = tokenize(line);
        if (tokens.empty()) continue;

        string labelFound = "";
        vector<string> instrTokens = tokens;

        // Check for label
        if (!tokens[0].empty() && tokens[0].back() == ':') {
            labelFound = toUpper(tokens[0].substr(0, tokens[0].size() - 1));

            if (!isValidLabel(labelFound)) {
                errors.push_back({lineNum, "Invalid label name: '" + labelFound + "'"});
                continue;
            }
            if (symTable.count(labelFound)) {
                errors.push_back({lineNum, "Duplicate label: '" + labelFound + "'"});
                continue;
            }

            symTable[labelFound] = locationCounter;
            instrTokens = vector<string>(tokens.begin() + 1, tokens.end());
        }

        if (instrTokens.empty()) continue;

        string instr = toUpper(instrTokens[0]);
        vector<string> operands(instrTokens.begin() + 1, instrTokens.end());

        // DATA statement
        if (instr == "DATA") {
            if (operands.empty()) {
                errors.push_back({lineNum, "DATA statement missing value"});
                continue;
            }
            if (!isValidNumber(operands[0])) {
                errors.push_back({lineNum, "DATA value must be numeric: '" + operands[0] + "'"});
                continue;
            }
            int dataAddr = dataCounter++;
            if (!labelFound.empty())
                symTable[labelFound] = dataAddr;

            IntermediateEntry entry;
            entry.lineNum = lineNum;
            entry.address = dataAddr;
            entry.type = "data";
            entry.instruction = "DATA";
            entry.operands = operands;
            entry.original = trim(sourceLines[i]);
            entry.label = labelFound;
            intermediateCode.push_back(entry);

            cout << setw(6) << lineNum << setw(8) << "0x"+intToHex(dataAddr)
                 << setw(16) << labelFound << setw(12) << "DATA" << operands[0] << "\\n";
            continue;
        }

        // Check valid instruction
        if (!MNT.count(instr)) {
            errors.push_back({lineNum, "Unknown instruction: '" + instr + "'"});
            locationCounter++;
            continue;
        }

        IntermediateEntry entry;
        entry.lineNum = lineNum;
        entry.address = locationCounter;
        entry.type = "executable";
        entry.instruction = instr;
        entry.operands = operands;
        entry.original = trim(sourceLines[i]);
        entry.label = labelFound;
        intermediateCode.push_back(entry);

        string opsStr = "";
        for (auto& o : operands) opsStr += o + " ";

        cout << setw(6) << lineNum << setw(8) << "0x"+intToHex(locationCounter)
             << setw(16) << labelFound << setw(12) << instr << opsStr << "\\n";

        locationCounter++;
    }

    cout << "\\n--- Symbol Table ---\\n";
    cout << left << setw(16) << "Symbol" << setw(12) << "Decimal" << "Hex Address\\n";
    cout << string(40, '-') << "\\n";
    for (auto& [sym, addr] : symTable) {
        cout << setw(16) << sym << setw(12) << addr << "0x" << intToHex(addr) << "\\n";
    }

    return errors.empty();
}

// ============================================================
// PASS 2: Code Generation using Symbol Table
// ============================================================

bool pass2(
    const vector<IntermediateEntry>& intermediateCode,
    const map<string, int>& symTable,
    vector<MachineEntry>& machineCode,
    vector<AssemblerError>& errors)
{
    cout << "\\n========== PASS 2: Code Generation ==========\\n";
    cout << left << setw(10) << "Address" << setw(22) << "Machine Code" << "Source\\n";
    cout << string(60, '-') << "\\n";

    for (const auto& entry : intermediateCode) {
        int lineNum = entry.lineNum;
        string hexAddr = intToHex(entry.address);
        const string& instr = entry.instruction;
        const auto& ops = entry.operands;
        MachineEntry mc;
        mc.address = hexAddr;
        mc.type = entry.type;
        mc.original = entry.original;
        mc.lineNum = lineNum;

        // DATA
        if (instr == "DATA") {
            int val = stoi(ops[0]);
            mc.instruction = "00 0000 " + intToHex(val);
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << setw(22-10) << ""
                 << left << setw(22) << mc.instruction << entry.original << "\\n";
            continue;
        }

        string opcode = MNT.at(instr);

        if (instr == "LOAD") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "LOAD requires 2 operands"});
                continue;
            }
            string reg = toUpper(ops[0]);
            string addrStr = removeParens(toUpper(ops[1]));

            if (!isValidRegister(reg)) {
                errors.push_back({lineNum, "Invalid register: '" + ops[0] + "'"});
                continue;
            }

            string resolvedAddr;
            if (isValidNumber(addrStr)) {
                resolvedAddr = intToHex(stoi(addrStr));
            } else if (symTable.count(addrStr)) {
                resolvedAddr = intToHex(symTable.at(addrStr));
                cout << "  [Resolve] " << addrStr << " → 0x" << resolvedAddr << "\\n";
            } else {
                errors.push_back({lineNum, "Undefined symbol: '" + addrStr + "'"});
                continue;
            }

            mc.instruction = opcode + " " + reg + " " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << "   " << left << setw(22) << mc.instruction << entry.original << "\\n";
        }
        else if (instr == "STORE") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "STORE requires 2 operands"});
                continue;
            }
            string reg = toUpper(ops[0]);
            string addrStr = removeParens(toUpper(ops[1]));

            if (!isValidRegister(reg)) {
                errors.push_back({lineNum, "Invalid register: '" + ops[0] + "'"});
                continue;
            }

            string resolvedAddr;
            if (isValidNumber(addrStr)) {
                resolvedAddr = intToHex(stoi(addrStr));
            } else if (symTable.count(addrStr)) {
                resolvedAddr = intToHex(symTable.at(addrStr));
                cout << "  [Resolve] " << addrStr << " → 0x" << resolvedAddr << "\\n";
            } else {
                errors.push_back({lineNum, "Undefined symbol: '" + addrStr + "'"});
                continue;
            }

            mc.instruction = opcode + " " + reg + " " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << "   " << left << setw(22) << mc.instruction << entry.original << "\\n";
        }
        else if (instr == "ADD") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "ADD requires 2 operands"});
                continue;
            }
            string reg1 = toUpper(ops[0]);
            string op2  = toUpper(ops[1]);

            if (!isValidRegister(reg1)) {
                errors.push_back({lineNum, "Invalid register: '" + ops[0] + "'"});
                continue;
            }

            string op2Str;
            if (isValidRegister(op2)) {
                op2Str = op2;
            } else if (isValidNumber(op2)) {
                op2Str = "#" + intToHex(stoi(op2), 2);
            } else {
                errors.push_back({lineNum, "Invalid ADD operand: '" + op2 + "'"});
                continue;
            }

            mc.instruction = opcode + " " + reg1 + " " + op2Str;
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << "   " << left << setw(22) << mc.instruction << entry.original << "\\n";
        }
        else if (instr == "JUMP") {
            if (ops.empty()) {
                errors.push_back({lineNum, "JUMP requires a label operand"});
                continue;
            }
            string target = removeParens(toUpper(ops[0]));

            string resolvedAddr;
            if (isValidNumber(target)) {
                resolvedAddr = intToHex(stoi(target));
            } else if (symTable.count(target)) {
                resolvedAddr = intToHex(symTable.at(target));
                cout << "  [Resolve] " << target << " → 0x" << resolvedAddr << "\\n";
            } else {
                errors.push_back({lineNum, "Undefined label: '" + target + "'"});
                continue;
            }

            mc.instruction = opcode + " 0000 " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << "   " << left << setw(22) << mc.instruction << entry.original << "\\n";
        }
        else if (instr == "HALT") {
            mc.instruction = opcode + " 0000 0000";
            machineCode.push_back(mc);
            cout << "0x"+hexAddr << "   " << left << setw(22) << mc.instruction << entry.original << "\\n";
        }
    }

    return errors.empty();
}

// ============================================================
// MAIN FUNCTION
// ============================================================

int main() {
    cout << "========================================\\n";
    cout << "       MiniASM Assembler v1.0           \\n";
    cout << "========================================\\n\\n";

    // Sample program embedded in code
    // To use a file: replace lines with file reading
    vector<string> sourceCode = {
${cppSourceCodeLines}
    };

    cout << "--- Source Program ---\\n";
    for (int i = 0; i < (int)sourceCode.size(); i++) {
        cout << setw(4) << (i+1) << " | " << sourceCode[i] << "\\n";
    }

    vector<IntermediateEntry> intermediateCode;
    vector<MachineEntry> machineCode;
    vector<AssemblerError> errors;
    map<string, int> symTable;

    // PASS 1
    pass1(sourceCode, intermediateCode, symTable, errors);

    if (!errors.empty()) {
        cout << "\\n========== PASS 1 ERRORS ==========\\n";
        for (auto& e : errors) {
            cout << "ERROR at line " << e.line << ": " << e.message << "\\n";
        }
        cout << "Assembly halted due to errors.\\n";
        return 1;
    }

    // PASS 2
    errors.clear();
    pass2(intermediateCode, symTable, machineCode, errors);

    if (!errors.empty()) {
        cout << "\\n========== PASS 2 ERRORS ==========\\n";
        for (auto& e : errors) {
            cout << "ERROR at line " << e.line << ": " << e.message << "\\n";
        }
        cout << "Assembly failed.\\n";
        return 1;
    }

    // Final output
    cout << "\\n========== ASSEMBLY COMPLETE ==========\\n";
    cout << "Machine Code Generated: " << machineCode.size() << " entries\\n";
    cout << "\\n--- Final Output ---\\n";
    cout << left << setw(10) << "Address" << setw(24) << "Machine Code" << "Source\\n";
    cout << string(60, '-') << "\\n";
    for (auto& mc : machineCode) {
        cout << "0x" << mc.address << "   " << setw(24) << mc.instruction << mc.original << "\\n";
    }

    cout << "\\nAssembly successful!\\n";
    return 0;
}`;

  return (
    <section id="cpp" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-orange-600/10 border border-orange-500/20 rounded-full px-4 py-2 mb-4">
            <span className="text-orange-400 text-sm">C++ Implementation</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            Assembler <span className="gradient-text">C++ Source Code</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Complete two-pass assembler implementation in C++ with detailed comments,
            error handling, and formatted output.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Lines of Code", value: "~300", color: "blue" },
            { label: "Functions", value: "8+", color: "purple" },
            { label: "Data Structures", value: "4", color: "green" },
            { label: "Passes", value: "2", color: "yellow" },
          ].map((stat) => (
            <div key={stat.label} className={`bg-${stat.color}-900/20 border border-${stat.color}-500/20 rounded-xl p-4 text-center`}>
              <div className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Code Display */}
        <div className="terminal">
          <div className="terminal-header justify-between">
            <div className="flex items-center gap-2">
              <div className="dot dot-red"></div>
              <div className="dot dot-yellow"></div>
              <div className="dot dot-green"></div>
              <span className="text-gray-400 text-xs ml-2">miniasm.cpp</span>
            </div>
            <button
              onClick={() => handleCopy(cppCode)}
              className={`text-xs px-3 py-1 rounded transition-all ${
                copied
                  ? "bg-green-600 text-white"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white"
              }`}
            >
              {copied ? "✅ Copied!" : "📋 Copy Code"}
            </button>
          </div>
          <pre className="p-6 text-sm code-font overflow-x-auto overflow-y-auto max-h-[600px] leading-6">
            {cppCode.split("\n").map((line, i) => {
              // Simple syntax highlighting
              let content = line;
              let className = "text-gray-300";

              if (line.trim().startsWith("//")) {
                className = "text-gray-600";
              } else if (line.includes("//")) {
                const commentIdx = line.indexOf("//");
                return (
                  <div key={i}>
                    <span className="text-gray-600 select-none text-xs mr-3">
                      {String(i + 1).padStart(4, " ")}
                    </span>
                    <span className="text-gray-300">{line.substring(0, commentIdx)}</span>
                    <span className="text-gray-600">{line.substring(commentIdx)}</span>
                    {"\n"}
                  </div>
                );
              }

              return (
                <div key={i}>
                  <span className="text-gray-600 select-none text-xs mr-3">
                    {String(i + 1).padStart(4, " ")}
                  </span>
                  <span className={className}>{line}</span>
                  {"\n"}
                </div>
              );
            })}
          </pre>
        </div>

        {/* Compilation Instructions */}
        <div className="mt-6 bg-gray-800/50 border border-gray-700 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">🔨 How to Compile & Run</h3>
          <div className="space-y-3">
            {[
              { cmd: "g++ -std=c++17 -o miniasm miniasm.cpp", desc: "Compile the assembler" },
              { cmd: "./miniasm", desc: "Run with embedded sample program" },
              { cmd: "g++ -std=c++17 -o miniasm miniasm.cpp && ./miniasm", desc: "Compile and run in one step" },
            ].map((item, i) => (
              <div key={i} className="bg-gray-900 rounded-lg p-3">
                <div className="text-gray-500 text-xs mb-1">{item.desc}</div>
                <code className="text-green-300 code-font text-sm">$ {item.cmd}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CppCode;
