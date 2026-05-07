// MiniASM Assembler Implementation in JavaScript
// Mirrors the C++ implementation logic

export const INSTRUCTIONS = {
  LOAD: { opcode: "01", format: "LOAD REG, (ADDR/IMM)", type: "executable" },
  STORE: { opcode: "02", format: "STORE REG, (ADDR)", type: "executable" },
  ADD: { opcode: "03", format: "ADD REG, REG/IMM", type: "executable" },
  JUMP: { opcode: "04", format: "JUMP (LABEL)", type: "executable" },
  HALT: { opcode: "05", format: "HALT", type: "executable" },
  DATA: { opcode: "00", format: "LABEL DATA VALUE", type: "data" },
};

export const REGISTERS = ["R0", "R1", "R2", "R3", "R4", "R5", "R6", "R7"];

class AssemblerError {
  constructor(line, message, type = "ERROR") {
    this.line = line;
    this.message = message;
    this.type = type;
  }
}

function isValidRegister(reg) {
  return REGISTERS.includes(reg.toUpperCase());
}

function isValidNumber(val) {
  return !isNaN(parseInt(val));
}

function isValidLabel(label) {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(label);
}

export function assemble(sourceCode) {
  const lines = sourceCode.split("\n");
  const symbolTable = {};
  const intermediateCode = [];
  const machineCode = [];
  const errors = [];
  const warnings = [];
  const pass1Log = [];
  const pass2Log = [];

  let locationCounter = 0;
  let dataSegmentStart = 100;
  let dataCounter = dataSegmentStart;

  // ============ PASS 1 ============
  pass1Log.push({
    step: "Pass 1 Started",
    desc: "Building Symbol Table & Intermediate Code",
  });

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    let line = lines[i].trim();

    // Remove comments
    const commentIdx = line.indexOf(";");
    if (commentIdx !== -1) {
      line = line.substring(0, commentIdx).trim();
    }

    if (!line) continue;

    const tokens = line.split(/[\s,]+/).filter((t) => t.length > 0);
    if (tokens.length === 0) continue;

    let label = null;
    let instrTokens = tokens;

    // Check for label (ends with :)
    if (tokens[0].endsWith(":")) {
      label = tokens[0].slice(0, -1).toUpperCase();

      if (!isValidLabel(label)) {
        errors.push(
          new AssemblerError(lineNum, `Invalid label name: "${label}"`)
        );
        continue;
      }

      if (symbolTable[label]) {
        errors.push(
          new AssemblerError(
            lineNum,
            `Duplicate label definition: "${label}"`,
            "ERROR"
          )
        );
        continue;
      }

      symbolTable[label] = locationCounter;
      instrTokens = tokens.slice(1);
      pass1Log.push({
        step: `Line ${lineNum}`,
        desc: `Label "${label}" → Address ${locationCounter.toString(16).toUpperCase().padStart(4, "0")}`,
        type: "label",
      });
    }

    if (instrTokens.length === 0) continue;

    const instr = instrTokens[0].toUpperCase();

    if (instr === "DATA") {
      // Data statement: [LABEL:] DATA VALUE
      const value = instrTokens[1];
      if (!value) {
        errors.push(
          new AssemblerError(lineNum, "DATA statement missing value")
        );
        continue;
      }
      if (!isValidNumber(value)) {
        errors.push(
          new AssemblerError(
            lineNum,
            `DATA value must be numeric, got: "${value}"`
          )
        );
        continue;
      }

      const addr = dataCounter++;
      if (label) {
        symbolTable[label] = addr;
        // Override the LC-based address with data segment address
        pass1Log.push({
          step: `Line ${lineNum}`,
          desc: `DATA "${label}" = ${value} @ address ${addr.toString(16).toUpperCase().padStart(4, "0")}`,
          type: "data",
        });
      }

      intermediateCode.push({
        lineNum,
        address: addr,
        type: "data",
        instr: "DATA",
        operands: [value],
        original: line,
        label,
      });
      continue;
    }

    if (!INSTRUCTIONS[instr] && instr !== "DATA") {
      errors.push(
        new AssemblerError(
          lineNum,
          `Unknown instruction: "${instr}". Valid: LOAD, STORE, ADD, JUMP, HALT, DATA`
        )
      );
      locationCounter++;
      continue;
    }

    const operands = instrTokens.slice(1);
    intermediateCode.push({
      lineNum,
      address: locationCounter,
      type: "executable",
      instr,
      operands,
      original: line,
      label,
    });

    pass1Log.push({
      step: `Line ${lineNum}`,
      desc: `Instruction "${instr}" @ LC=${locationCounter.toString(16).toUpperCase().padStart(4, "0")}`,
      type: "instruction",
    });

    locationCounter++;
  }

  pass1Log.push({
    step: "Pass 1 Complete",
    desc: `Symbol Table has ${Object.keys(symbolTable).length} entries`,
  });

  if (errors.length > 0) {
    return { errors, warnings, symbolTable, intermediateCode, machineCode: [], pass1Log, pass2Log };
  }

  // ============ PASS 2 ============
  pass2Log.push({
    step: "Pass 2 Started",
    desc: "Generating Machine Code using Symbol Table",
  });

  for (const item of intermediateCode) {
    const { lineNum, address, instr, operands, type } = item;

    if (type === "data") {
      const val = parseInt(operands[0]);
      const hexVal = val.toString(16).toUpperCase().padStart(4, "0");
      const hexAddr = address.toString(16).toUpperCase().padStart(4, "0");
      machineCode.push({
        address: hexAddr,
        instruction: `00 0000 ${hexVal}`,
        type: "data",
        original: item.original,
        lineNum,
      });
      pass2Log.push({
        step: `Line ${lineNum}`,
        desc: `DATA: [${hexAddr}] = ${hexVal}`,
        type: "data",
      });
      continue;
    }

    const hexAddr = address.toString(16).toUpperCase().padStart(4, "0");

    switch (instr) {
      case "LOAD": {
        // LOAD REG, (ADDR) or LOAD REG, IMM
        if (operands.length < 2) {
          errors.push(
            new AssemblerError(lineNum, "LOAD requires 2 operands: REG, (ADDR/IMM)")
          );
          break;
        }
        const reg = operands[0];
        let addrStr = operands[1].replace(/[()]/g, "");

        if (!isValidRegister(reg)) {
          errors.push(
            new AssemblerError(lineNum, `Invalid register: "${reg}"`)
          );
          break;
        }

        let resolvedAddr;
        if (isValidNumber(addrStr)) {
          resolvedAddr = parseInt(addrStr).toString(16).toUpperCase().padStart(4, "0");
        } else if (symbolTable[addrStr.toUpperCase()] !== undefined) {
          resolvedAddr = symbolTable[addrStr.toUpperCase()].toString(16).toUpperCase().padStart(4, "0");
          pass2Log.push({
            step: `Line ${lineNum}`,
            desc: `Symbol "${addrStr}" resolved to address ${resolvedAddr}`,
            type: "resolve",
          });
        } else {
          errors.push(
            new AssemblerError(lineNum, `Undefined symbol: "${addrStr}"`)
          );
          break;
        }

        const regNum = parseInt(reg.substring(1));
        machineCode.push({
          address: hexAddr,
          instruction: `01 R${regNum} ${resolvedAddr}`,
          type: "executable",
          original: item.original,
          lineNum,
        });
        pass2Log.push({
          step: `Line ${lineNum}`,
          desc: `LOAD: [${hexAddr}] → 01 R${regNum} ${resolvedAddr}`,
          type: "instruction",
        });
        break;
      }

      case "STORE": {
        if (operands.length < 2) {
          errors.push(
            new AssemblerError(lineNum, "STORE requires 2 operands: REG, (ADDR)")
          );
          break;
        }
        const reg = operands[0];
        let addrStr = operands[1].replace(/[()]/g, "");

        if (!isValidRegister(reg)) {
          errors.push(new AssemblerError(lineNum, `Invalid register: "${reg}"`));
          break;
        }

        let resolvedAddr;
        if (isValidNumber(addrStr)) {
          resolvedAddr = parseInt(addrStr).toString(16).toUpperCase().padStart(4, "0");
        } else if (symbolTable[addrStr.toUpperCase()] !== undefined) {
          resolvedAddr = symbolTable[addrStr.toUpperCase()].toString(16).toUpperCase().padStart(4, "0");
          pass2Log.push({
            step: `Line ${lineNum}`,
            desc: `Symbol "${addrStr}" resolved to address ${resolvedAddr}`,
            type: "resolve",
          });
        } else {
          errors.push(new AssemblerError(lineNum, `Undefined symbol: "${addrStr}"`));
          break;
        }

        const regNum = parseInt(reg.substring(1));
        machineCode.push({
          address: hexAddr,
          instruction: `02 R${regNum} ${resolvedAddr}`,
          type: "executable",
          original: item.original,
          lineNum,
        });
        pass2Log.push({
          step: `Line ${lineNum}`,
          desc: `STORE: [${hexAddr}] → 02 R${regNum} ${resolvedAddr}`,
          type: "instruction",
        });
        break;
      }

      case "ADD": {
        if (operands.length < 2) {
          errors.push(
            new AssemblerError(lineNum, "ADD requires 2 operands: REG, REG/IMM")
          );
          break;
        }
        const reg1 = operands[0];
        const op2 = operands[1];

        if (!isValidRegister(reg1)) {
          errors.push(new AssemblerError(lineNum, `Invalid register: "${reg1}"`));
          break;
        }

        let op2Str;
        if (isValidRegister(op2)) {
          op2Str = op2.toUpperCase();
        } else if (isValidNumber(op2)) {
          op2Str = `#${parseInt(op2).toString(16).toUpperCase()}`;
        } else {
          errors.push(new AssemblerError(lineNum, `Invalid ADD operand: "${op2}"`));
          break;
        }

        const regNum = parseInt(reg1.substring(1));
        machineCode.push({
          address: hexAddr,
          instruction: `03 R${regNum} ${op2Str}`,
          type: "executable",
          original: item.original,
          lineNum,
        });
        pass2Log.push({
          step: `Line ${lineNum}`,
          desc: `ADD: [${hexAddr}] → 03 R${regNum} ${op2Str}`,
          type: "instruction",
        });
        break;
      }

      case "JUMP": {
        if (operands.length < 1) {
          errors.push(new AssemblerError(lineNum, "JUMP requires a label operand"));
          break;
        }
        let targetStr = operands[0].replace(/[()]/g, "");

        let resolvedAddr;
        if (isValidNumber(targetStr)) {
          resolvedAddr = parseInt(targetStr).toString(16).toUpperCase().padStart(4, "0");
        } else if (symbolTable[targetStr.toUpperCase()] !== undefined) {
          resolvedAddr = symbolTable[targetStr.toUpperCase()].toString(16).toUpperCase().padStart(4, "0");
          pass2Log.push({
            step: `Line ${lineNum}`,
            desc: `Label "${targetStr}" resolved to address ${resolvedAddr}`,
            type: "resolve",
          });
        } else {
          errors.push(new AssemblerError(lineNum, `Undefined label: "${targetStr}"`));
          break;
        }

        machineCode.push({
          address: hexAddr,
          instruction: `04 0000 ${resolvedAddr}`,
          type: "executable",
          original: item.original,
          lineNum,
        });
        pass2Log.push({
          step: `Line ${lineNum}`,
          desc: `JUMP: [${hexAddr}] → 04 0000 ${resolvedAddr}`,
          type: "instruction",
        });
        break;
      }

      case "HALT": {
        machineCode.push({
          address: hexAddr,
          instruction: `05 0000 0000`,
          type: "executable",
          original: item.original,
          lineNum,
        });
        pass2Log.push({
          step: `Line ${lineNum}`,
          desc: `HALT: [${hexAddr}] → 05 0000 0000`,
          type: "instruction",
        });
        break;
      }

      default:
        errors.push(new AssemblerError(lineNum, `Unknown instruction: "${instr}"`));
    }
  }

  pass2Log.push({
    step: "Pass 2 Complete",
    desc: `Generated ${machineCode.length} machine code entries`,
  });

  return {
    errors,
    warnings,
    symbolTable,
    intermediateCode,
    machineCode,
    pass1Log,
    pass2Log,
  };
}

export const SAMPLE_PROGRAMS = {
  basic: `; MiniASM Sample Program - Basic Arithmetic
; Load two values, add them, store result

START:  LOAD  R1, (NUM1)    ; Load first number into R1
        LOAD  R2, (NUM2)    ; Load second number into R2
        ADD   R1, R2        ; R1 = R1 + R2
        STORE R1, (RESULT)  ; Store result
        HALT                ; Stop execution

NUM1:   DATA  42            ; First operand = 42
NUM2:   DATA  58            ; Second operand = 58
RESULT: DATA  0             ; Result storage`,

  loop: `; MiniASM Sample Program - Simple Loop
; Demonstrates JUMP instruction

        LOAD  R0, (COUNTER) ; Load counter
        LOAD  R1, (VAL)     ; Load value
LOOP:   ADD   R1, 10        ; Add 10 each iteration
        ADD   R0, 1         ; Increment counter
        JUMP  (LOOP)        ; Jump back (infinite)
        HALT

COUNTER: DATA 0
VAL:     DATA 0`,

  error: `; MiniASM Error Demo Program
; Contains intentional errors for demonstration

        LOAD  R9, (DATA1)   ; ERROR: R9 is invalid register
        STORE R1, (UNKNOWN) ; ERROR: Undefined symbol UNKNOWN
        MUL   R1, R2        ; ERROR: Unknown instruction MUL
        ADD   R2             ; ERROR: Missing second operand
        HALT

DATA1:  DATA  100
DATA1:  DATA  200           ; ERROR: Duplicate label`,
};
