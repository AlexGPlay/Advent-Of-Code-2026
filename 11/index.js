import fs from "fs";

// Utils
const readData = () => {
  const data = fs.readFileSync("11/input.txt", "utf8");
  const lines = data.split("\n");

  return lines.map((line) => {
    const elems = line.split(" ");
    const [, , elem1, op, elem2] = elems;

    const hasConditional = line.includes("if");
    const meetsCondition = hasConditional
      ? (acc) => {
          const condition = elems[7];
          const conditionValue = parseInt(elems[8]);
          if (condition === "<") return acc < conditionValue;
          if (condition === ">") return acc > conditionValue;
          return false;
        }
      : () => true;

    return {
      operation: (acc) => {
        if (!meetsCondition(acc)) return acc;

        if (op === "+") return acc + parseInt(elem2);
        return parseInt(elem1) - acc;
      },
      reverseOperation: (result) => {
        if (op === "+") return -parseInt(elem2) + result;
        return parseInt(elem1) - result;
      },
      hasConditional: hasConditional,
      conditionalData: hasConditional
        ? {
            operation: elems[7],
            value: parseInt(elems[8]),
          }
        : null,
      dbg: line,
    };
  });
};

// Part 1
const part1 = () => {
  let acc = 2026;
  for (const instruction of readData()) {
    acc = instruction.operation(acc);
  }
  return acc;
};

// Part 2
const reverseRanges = (ranges, instruction) => {
  const executedBranch = ranges.map(([start, end]) => {
    const a = instruction.reverseOperation(start);
    const b = instruction.reverseOperation(end);

    return [Math.min(a, b), Math.max(a, b)];
  });

  if (!instruction.hasConditional) return executedBranch;
  const resultingRanges = [];

  const { operation, value } = instruction.conditionalData;
  if (operation === "<") {
    for (const [start, end] of executedBranch) {
      if (start < value)
        resultingRanges.push([start, Math.min(end, value - 1)]);
    }
    for (const [start, end] of ranges) {
      if (end >= value) resultingRanges.push([Math.max(start, value), end]);
    }
  } else if (operation === ">") {
    for (const [start, end] of executedBranch) {
      if (end > value) {
        resultingRanges.push([Math.max(start, value + 1), end]);
      }
    }
    for (const [start, end] of ranges) {
      if (start <= value) resultingRanges.push([start, Math.min(end, value)]);
    }
  }
  return resultingRanges;
};

const mergeRanges = (ranges) => {
  const sorted = ranges.toSorted((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1] + 1) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
};

const resolveBackwards = (data, expectedResult) => {
  let ranges = [[expectedResult, expectedResult]];

  for (const instruction of data.toReversed()) {
    ranges = reverseRanges(ranges, instruction);
    ranges = mergeRanges(ranges);
  }

  return ranges.reduce((total, [start, end]) => total + (end - start + 1), 0);
};

const part2 = () => {
  const expectedResult = 2026;
  const data = readData();

  return resolveBackwards(data, expectedResult);
};

// Main
console.log(part1());
console.log(part2());
