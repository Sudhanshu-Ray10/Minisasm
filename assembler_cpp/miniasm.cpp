// ============================================================
// MiniASM - Two-Pass Assembler in C++
// Language: MiniASM (5 instructions, 2 statement types)
// Instructions: LOAD, STORE, ADD, JUMP, HALT + DATA directive
// Compile: g++ -std=c++17 -o miniasm miniasm.cpp
// Run:     ./miniasm
// ============================================================

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include <map>
#include <algorithm>
#include <iomanip>
using namespace std;

// ============================================================
// STRUCTURES
// ============================================================

struct IntermediateEntry {
    int lineNum;
    int address;
    string type;          // "data" or "executable"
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

// ============================================================
// GLOBAL TABLES
// ============================================================

map<string, string> MNT = {
    {"LOAD",  "01"},
    {"STORE", "02"},
    {"ADD",   "03"},
    {"JUMP",  "04"},
    {"HALT",  "05"},
    {"DATA",  "00"}
};

vector<string> validRegisters = {"R0","R1","R2","R3","R4","R5","R6","R7"};

// ============================================================
// UTILITIES
// ============================================================

string toUpper(string s) {
    transform(s.begin(), s.end(), s.begin(), ::toupper);
    return s;
}

string trim(const string& s) {
    size_t start = s.find_first_not_of(" \t\r\n");
    size_t end   = s.find_last_not_of(" \t\r\n");
    if (start == string::npos) return "";
    return s.substr(start, end - start + 1);
}

vector<string> tokenize(const string& line) {
    vector<string> tokens;
    stringstream ss(line);
    string token;
    while (ss >> token) {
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

void printDivider(int len = 60) {
    cout << string(len, '=') << "\n";
}

// ============================================================
// PASS 1: Build Symbol Table + Intermediate Code
// ============================================================

bool pass1(
    const vector<string>& sourceLines,
    vector<IntermediateEntry>& intermediateCode,
    map<string, int>& symTable,
    vector<AssemblerError>& errors)
{
    int locationCounter = 0;
    int dataCounter     = 100; // Data segment starts at 0x0064

    cout << "\n";
    printDivider();
    cout << "  PASS 1: Symbol Collection & Intermediate Code\n";
    printDivider();
    cout << left
         << setw(6)  << "Line"
         << setw(10) << "LC (Hex)"
         << setw(16) << "Label"
         << setw(12) << "Instr"
         << "Operands\n";
    cout << string(60, '-') << "\n";

    for (int i = 0; i < (int)sourceLines.size(); i++) {
        int lineNum = i + 1;
        string line = sourceLines[i];

        // Strip comment
        size_t cmt = line.find(';');
        if (cmt != string::npos) line = line.substr(0, cmt);
        line = trim(line);
        if (line.empty()) continue;

        vector<string> tokens = tokenize(line);
        if (tokens.empty()) continue;

        string labelFound = "";
        vector<string> instrTokens = tokens;

        // Label detection
        if (!tokens[0].empty() && tokens[0].back() == ':') {
            labelFound = toUpper(tokens[0].substr(0, tokens[0].size() - 1));

            if (!isValidLabel(labelFound)) {
                errors.push_back({lineNum,
                    "Invalid label name: '" + labelFound + "'"});
                continue;
            }
            if (symTable.count(labelFound)) {
                errors.push_back({lineNum,
                    "Duplicate label definition: '" + labelFound + "'"});
                continue;
            }

            symTable[labelFound] = locationCounter;
            instrTokens = vector<string>(tokens.begin() + 1, tokens.end());
        }

        if (instrTokens.empty()) continue;

        string instr   = toUpper(instrTokens[0]);
        vector<string> operands(instrTokens.begin() + 1, instrTokens.end());

        // DATA statement
        if (instr == "DATA") {
            if (operands.empty()) {
                errors.push_back({lineNum, "DATA statement missing value"});
                continue;
            }
            if (!isValidNumber(operands[0])) {
                errors.push_back({lineNum,
                    "DATA value must be numeric, got: '" + operands[0] + "'"});
                continue;
            }

            int dataAddr = dataCounter++;
            if (!labelFound.empty())
                symTable[labelFound] = dataAddr;

            IntermediateEntry entry;
            entry.lineNum     = lineNum;
            entry.address     = dataAddr;
            entry.type        = "data";
            entry.instruction = "DATA";
            entry.operands    = operands;
            entry.original    = trim(sourceLines[i]);
            entry.label       = labelFound;
            intermediateCode.push_back(entry);

            cout << setw(6)  << lineNum
                 << setw(10) << ("0x" + intToHex(dataAddr))
                 << setw(16) << labelFound
                 << setw(12) << "DATA"
                 << operands[0] << "\n";
            continue;
        }

        // Validate instruction
        if (!MNT.count(instr)) {
            errors.push_back({lineNum,
                "Unknown instruction: '" + instr +
                "'. Valid: LOAD, STORE, ADD, JUMP, HALT, DATA"});
            locationCounter++;
            continue;
        }

        IntermediateEntry entry;
        entry.lineNum     = lineNum;
        entry.address     = locationCounter;
        entry.type        = "executable";
        entry.instruction = instr;
        entry.operands    = operands;
        entry.original    = trim(sourceLines[i]);
        entry.label       = labelFound;
        intermediateCode.push_back(entry);

        string opsStr;
        for (auto& o : operands) opsStr += o + " ";
        cout << setw(6)  << lineNum
             << setw(10) << ("0x" + intToHex(locationCounter))
             << setw(16) << labelFound
             << setw(12) << instr
             << opsStr   << "\n";

        locationCounter++;
    }

    // Print Symbol Table
    cout << "\n";
    printDivider();
    cout << "  SYMBOL TABLE\n";
    printDivider();
    cout << left << setw(16) << "Symbol" << setw(12) << "Decimal" << "Hex Address\n";
    cout << string(40, '-') << "\n";
    for (auto& [sym, addr] : symTable) {
        cout << setw(16) << sym
             << setw(12) << addr
             << "0x" << intToHex(addr) << "\n";
    }

    return errors.empty();
}

// ============================================================
// PASS 2: Code Generation
// ============================================================

bool pass2(
    const vector<IntermediateEntry>& intermediateCode,
    const map<string, int>& symTable,
    vector<MachineEntry>& machineCode,
    vector<AssemblerError>& errors)
{
    cout << "\n";
    printDivider();
    cout << "  PASS 2: Machine Code Generation\n";
    printDivider();
    cout << left
         << setw(12) << "Address"
         << setw(26) << "Machine Code"
         << "Source\n";
    cout << string(60, '-') << "\n";

    for (const auto& entry : intermediateCode) {
        int    lineNum = entry.lineNum;
        string hexAddr = intToHex(entry.address);
        const  string& instr = entry.instruction;
        const  auto&   ops   = entry.operands;

        MachineEntry mc;
        mc.address  = hexAddr;
        mc.type     = entry.type;
        mc.original = entry.original;
        mc.lineNum  = lineNum;

        // ---- DATA ----
        if (instr == "DATA") {
            int val = stoi(ops[0]);
            mc.instruction = "00 0000 " + intToHex(val);
            machineCode.push_back(mc);
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
            continue;
        }

        string opcode = MNT.at(instr);

        // ---- LOAD ----
        if (instr == "LOAD") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "LOAD requires 2 operands: REG, (ADDR/IMM)"});
                continue;
            }
            string reg     = toUpper(ops[0]);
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
                cout << "  [Resolve] " << addrStr
                     << " -> 0x" << resolvedAddr << "\n";
            } else {
                errors.push_back({lineNum, "Undefined symbol: '" + addrStr + "'"});
                continue;
            }

            mc.instruction = opcode + " " + reg + " " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
        }

        // ---- STORE ----
        else if (instr == "STORE") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "STORE requires 2 operands: REG, (ADDR)"});
                continue;
            }
            string reg     = toUpper(ops[0]);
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
                cout << "  [Resolve] " << addrStr
                     << " -> 0x" << resolvedAddr << "\n";
            } else {
                errors.push_back({lineNum, "Undefined symbol: '" + addrStr + "'"});
                continue;
            }

            mc.instruction = opcode + " " + reg + " " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
        }

        // ---- ADD ----
        else if (instr == "ADD") {
            if (ops.size() < 2) {
                errors.push_back({lineNum, "ADD requires 2 operands: REG, REG/IMM"});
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
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
        }

        // ---- JUMP ----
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
                cout << "  [Resolve] " << target
                     << " -> 0x" << resolvedAddr << "\n";
            } else {
                errors.push_back({lineNum, "Undefined label: '" + target + "'"});
                continue;
            }

            mc.instruction = opcode + " 0000 " + resolvedAddr;
            machineCode.push_back(mc);
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
        }

        // ---- HALT ----
        else if (instr == "HALT") {
            mc.instruction = opcode + " 0000 0000";
            machineCode.push_back(mc);
            cout << "0x" << setw(10) << hexAddr
                 << setw(26) << mc.instruction
                 << entry.original << "\n";
        }
    }

    return errors.empty();
}

// ============================================================
// MAIN
// ============================================================

int main() {
    printDivider();
    cout << "        MiniASM Assembler v1.0\n";
    cout << "  Two-Pass Assembler | System Software Lab\n";
    printDivider();

    // ---------- Source Program ----------
    vector<string> sourceCode = {
        "; MiniASM Sample Program",
        "; Adds two numbers and stores result",
        "",
        "START:  LOAD  R1, (NUM1)    ; Load first number into R1",
        "        LOAD  R2, (NUM2)    ; Load second number into R2",
        "        ADD   R1, R2        ; R1 = R1 + R2",
        "        STORE R1, (RESULT)  ; Store result",
        "        HALT                ; Stop execution",
        "",
        "NUM1:   DATA  42            ; First operand",
        "NUM2:   DATA  58            ; Second operand",
        "RESULT: DATA  0             ; Result location"
    };

    // Print source
    cout << "\n  Source Program:\n";
    cout << string(60, '-') << "\n";
    for (int i = 0; i < (int)sourceCode.size(); i++) {
        cout << setw(4) << (i + 1) << " | " << sourceCode[i] << "\n";
    }

    // ---------- Assemble ----------
    vector<IntermediateEntry> intermediateCode;
    vector<MachineEntry>      machineCode;
    vector<AssemblerError>    errors;
    map<string, int>          symTable;

    pass1(sourceCode, intermediateCode, symTable, errors);

    if (!errors.empty()) {
        cout << "\n";
        printDivider();
        cout << "  PASS 1 ERRORS (" << errors.size() << " found)\n";
        printDivider();
        for (auto& e : errors)
            cout << "  ERROR [Line " << e.line << "]: " << e.message << "\n";
        cout << "\nAssembly FAILED. Fix errors and retry.\n";
        return 1;
    }

    errors.clear();
    pass2(intermediateCode, symTable, machineCode, errors);

    if (!errors.empty()) {
        cout << "\n";
        printDivider();
        cout << "  PASS 2 ERRORS (" << errors.size() << " found)\n";
        printDivider();
        for (auto& e : errors)
            cout << "  ERROR [Line " << e.line << "]: " << e.message << "\n";
        cout << "\nAssembly FAILED.\n";
        return 1;
    }

    // ---------- Summary ----------
    cout << "\n";
    printDivider();
    cout << "  ASSEMBLY COMPLETE\n";
    cout << "  Generated " << machineCode.size() << " machine instructions.\n";
    printDivider();

    return 0;
}
