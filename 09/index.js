import fs from "fs";

// Utils
const BASE_PRINT_TIME = {
  "|": 2,
  "-": 3,
  F: 5,
  7: 7,
  L: 11,
  J: 13,
};

const readData = () => {
  return fs
    .readFileSync("09/input.txt", "utf8")
    .split("\n")
    .map((line) => line.split(""));
};

const isOutOfBounds = (position, board) => {
  return (
    position[0] < 0 ||
    position[0] >= board.length ||
    position[1] < 0 ||
    position[1] >= board[0].length
  );
};

const canBeUsed = (trace, position, board) => {
  const rightForbidden = ["#", "|", "F", "L"];
  const leftForbidden = ["#", "|", "J", "7"];
  const topForbidden = ["#", "-", "L", "J"];
  const bottomForbidden = ["#", "-", "F", "7"];

  const rightConnect = ["-", "F", "L"];
  const leftConnect = ["-", "J", "7"];
  const topConnect = ["|", "J", "L"];
  const bottomConnect = ["|", "F", "7"];

  if (trace === "F") {
    const rightPosition = [position[0], position[1] + 1];
    if (isOutOfBounds(rightPosition, board)) return false;
    const rightTrace = board[rightPosition[0]][rightPosition[1]];
    if (rightForbidden.includes(rightTrace)) return false;

    const bottomPosition = [position[0] + 1, position[1]];
    if (isOutOfBounds(bottomPosition, board)) return false;
    const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
    if (bottomForbidden.includes(bottomTrace)) return false;

    const leftPosition = [position[0], position[1] - 1];
    if (!isOutOfBounds(leftPosition, board)) {
      const leftTrace = board[leftPosition[0]][leftPosition[1]];
      if (rightConnect.includes(leftTrace)) return false;
    }

    const topPosition = [position[0] - 1, position[1]];
    if (!isOutOfBounds(topPosition, board)) {
      const topTrace = board[topPosition[0]][topPosition[1]];
      if (bottomConnect.includes(topTrace)) return false;
    }

    return true;
  }

  if (trace === "7") {
    const leftPosition = [position[0], position[1] - 1];
    if (isOutOfBounds(leftPosition, board)) return false;
    const leftTrace = board[leftPosition[0]][leftPosition[1]];
    if (leftForbidden.includes(leftTrace)) return false;

    const bottomPosition = [position[0] + 1, position[1]];
    if (isOutOfBounds(bottomPosition, board)) return false;
    const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
    if (bottomForbidden.includes(bottomTrace)) return false;

    const topPosition = [position[0] - 1, position[1]];
    if (!isOutOfBounds(topPosition, board)) {
      const topTrace = board[topPosition[0]][topPosition[1]];
      if (bottomConnect.includes(topTrace)) return false;
    }

    const rightPosition = [position[0], position[1] + 1];
    if (!isOutOfBounds(rightPosition, board)) {
      const rightTrace = board[rightPosition[0]][rightPosition[1]];
      if (leftConnect.includes(rightTrace)) return false;
    }

    return true;
  }

  if (trace === "L") {
    const rightPosition = [position[0], position[1] + 1];
    if (isOutOfBounds(rightPosition, board)) return false;
    const rightTrace = board[rightPosition[0]][rightPosition[1]];
    if (rightForbidden.includes(rightTrace)) return false;

    const topPosition = [position[0] - 1, position[1]];
    if (isOutOfBounds(topPosition, board)) return false;
    const topTrace = board[topPosition[0]][topPosition[1]];
    if (topForbidden.includes(topTrace)) return false;

    const bottomPosition = [position[0] + 1, position[1]];
    if (!isOutOfBounds(bottomPosition, board)) {
      const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
      if (topConnect.includes(bottomTrace)) return false;
    }

    const leftPosition = [position[0], position[1] - 1];
    if (!isOutOfBounds(leftPosition, board)) {
      const leftTrace = board[leftPosition[0]][leftPosition[1]];
      if (rightConnect.includes(leftTrace)) return false;
    }

    return true;
  }

  if (trace === "J") {
    const leftPosition = [position[0], position[1] - 1];
    if (isOutOfBounds(leftPosition, board)) return false;
    const leftTrace = board[leftPosition[0]][leftPosition[1]];
    if (leftForbidden.includes(leftTrace)) return false;

    const topPosition = [position[0] - 1, position[1]];
    if (isOutOfBounds(topPosition, board)) return false;
    const topTrace = board[topPosition[0]][topPosition[1]];
    if (topForbidden.includes(topTrace)) return false;

    const rightPosition = [position[0], position[1] + 1];
    if (!isOutOfBounds(rightPosition, board)) {
      const rightTrace = board[rightPosition[0]][rightPosition[1]];
      if (leftConnect.includes(rightTrace)) return false;
    }

    const bottomPosition = [position[0] + 1, position[1]];
    if (!isOutOfBounds(bottomPosition, board)) {
      const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
      if (topConnect.includes(bottomTrace)) return false;
    }

    return true;
  }

  if (trace === "|") {
    const topPosition = [position[0] - 1, position[1]];
    if (isOutOfBounds(topPosition, board)) return false;
    const topTrace = board[topPosition[0]][topPosition[1]];
    if (topForbidden.includes(topTrace)) return false;

    const bottomPosition = [position[0] + 1, position[1]];
    if (isOutOfBounds(bottomPosition, board)) return false;
    const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
    if (bottomForbidden.includes(bottomTrace)) return false;

    const leftPosition = [position[0], position[1] - 1];
    if (!isOutOfBounds(leftPosition, board)) {
      const leftTrace = board[leftPosition[0]][leftPosition[1]];
      if (rightConnect.includes(leftTrace)) return false;
    }

    const rightPosition = [position[0], position[1] + 1];
    if (!isOutOfBounds(rightPosition, board)) {
      const rightTrace = board[rightPosition[0]][rightPosition[1]];
      if (leftConnect.includes(rightTrace)) return false;
    }

    return true;
  }

  if (trace === "-") {
    const leftPosition = [position[0], position[1] - 1];
    if (isOutOfBounds(leftPosition, board)) return false;
    const leftTrace = board[leftPosition[0]][leftPosition[1]];
    if (leftForbidden.includes(leftTrace)) return false;

    const rightPosition = [position[0], position[1] + 1];
    if (isOutOfBounds(rightPosition, board)) return false;
    const rightTrace = board[rightPosition[0]][rightPosition[1]];
    if (rightForbidden.includes(rightTrace)) return false;

    const topPosition = [position[0] - 1, position[1]];
    if (!isOutOfBounds(topPosition, board)) {
      const topTrace = board[topPosition[0]][topPosition[1]];
      if (bottomConnect.includes(topTrace)) return false;
    }

    const bottomPosition = [position[0] + 1, position[1]];
    if (!isOutOfBounds(bottomPosition, board)) {
      const bottomTrace = board[bottomPosition[0]][bottomPosition[1]];
      if (topConnect.includes(bottomTrace)) return false;
    }

    return true;
  }

  throw new Error(`Invalid trace: ${trace}`);
};

const getPossibleTraces = (position, board) => {
  const possibilities = [];
  for (const trace of Object.keys(BASE_PRINT_TIME)) {
    if (canBeUsed(trace, position, board)) {
      possibilities.push(trace);
    }
  }

  return possibilities;
};

const getOrthogonalPositions = (position) => {
  return [
    [position[0], position[1] + 1],
    [position[0] + 1, position[1]],
    [position[0], position[1] - 1],
    [position[0] - 1, position[1]],
  ];
};

const buildPotentialBoard = (board, pruneInvalid = false) => {
  const potentialBoard = [];
  for (let i = 0; i < board.length; i++) {
    potentialBoard.push([]);
    for (let j = 0; j < board[i].length; j++) {
      potentialBoard[i].push(board[i][j]);
    }
  }

  const toReview = new Set();

  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (potentialBoard[i][j] !== ".") continue;
      const traces = getPossibleTraces([i, j], potentialBoard);
      if (pruneInvalid && traces.length === 0) return null;
      if (traces.length === 1) {
        potentialBoard[i][j] = traces[0];
        if (pruneInvalid && createsClosedCircuit(potentialBoard, [i, j]))
          return null;
        const affectedPositions = getOrthogonalPositions([i, j]);
        for (const position of affectedPositions)
          toReview.add(`${position[0]},${position[1]}`);
      } else potentialBoard[i][j] = ".";
    }
  }

  while (toReview.size > 0) {
    const position = toReview.values().next().value;
    toReview.delete(position);
    const [i, j] = position.split(",").map(Number);
    if (isOutOfBounds([i, j], potentialBoard)) continue;
    if (potentialBoard[i][j] !== ".") continue;

    const traces = getPossibleTraces([i, j], potentialBoard);
    if (pruneInvalid && traces.length === 0) return null;
    if (traces.length === 1) {
      potentialBoard[i][j] = traces[0];
      if (pruneInvalid && createsClosedCircuit(potentialBoard, [i, j]))
        return null;
      const affectedPositions = getOrthogonalPositions([i, j]);
      for (const position of affectedPositions)
        toReview.add(`${position[0]},${position[1]}`);
    }
  }

  return potentialBoard;
};

const getPrintTime = (trace, position) => {
  const baseTime = BASE_PRINT_TIME[trace];
  if (!baseTime) return 0;

  return baseTime * (1 + position[0] + position[1] * 1000);
};

const getBoardPrintTime = (board) => {
  let time = 0;
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      time += getPrintTime(board[i][j], [i, j]);
    }
  }
  return time;
};

// Part 1
const part1 = () => {
  const board = readData();
  const newBoard = buildPotentialBoard(board);
  return getBoardPrintTime(newBoard);
};

// Part 2
const isBoardFilled = (board) => {
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] === ".") return false;
    }
  }
  return true;
};

const countValidTraces = (board) => {
  let count = 0;
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] !== "#") count++;
    }
  }
  return count;
};

const getNext = (board, position) => {
  const trace = board[position[0]][position[1]];
  if (trace === "F")
    return [
      [position[0], position[1] + 1],
      [position[0] + 1, position[1]],
    ];
  if (trace === "7")
    return [
      [position[0], position[1] - 1],
      [position[0] + 1, position[1]],
    ];
  if (trace === "L")
    return [
      [position[0] - 1, position[1]],
      [position[0], position[1] + 1],
    ];
  if (trace === "J")
    return [
      [position[0] - 1, position[1]],
      [position[0], position[1] - 1],
    ];
  if (trace === "|")
    return [
      [position[0] - 1, position[1]],
      [position[0] + 1, position[1]],
    ];
  if (trace === "-")
    return [
      [position[0], position[1] - 1],
      [position[0], position[1] + 1],
    ];
  return [];
};

const createsClosedCircuit = (board, from) => {
  if (isBoardFilled(board)) return false;

  const visited = new Set();
  visited.add(from.join(","));

  const toVisit = [from];

  while (toVisit.length > 0) {
    const position = toVisit.shift();
    const next = getNext(board, position);
    for (const nextPosition of next) {
      if (board[nextPosition[0]][nextPosition[1]] === ".") return false;

      if (visited.has(`${nextPosition[0]},${nextPosition[1]}`)) continue;
      visited.add(`${nextPosition[0]},${nextPosition[1]}`);
      toVisit.push(nextPosition);
    }
  }

  return true;
};

const isSingleConnectedCircuit = (board, validTraces) => {
  if (!isBoardFilled(board)) return false;

  const getFirstPosition = (board) => {
    for (let i = 0; i < board.length; i++) {
      for (let j = 0; j < board[i].length; j++) {
        if (board[i][j] !== "#") return [i, j];
      }
    }
    return null;
  };

  const firstPosition = getFirstPosition(board);

  const visited = new Set();
  visited.add(firstPosition.join(","));

  const toVisit = [firstPosition];

  while (toVisit.length > 0) {
    const position = toVisit.shift();
    const next = getNext(board, position);
    for (const nextPosition of next) {
      if (visited.has(`${nextPosition[0]},${nextPosition[1]}`)) continue;
      visited.add(`${nextPosition[0]},${nextPosition[1]}`);
      toVisit.push(nextPosition);
    }
  }

  return visited.size === validTraces;
};

const getSortedPositionTraces = (board) => {
  const positionTraces = [];

  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] !== ".") continue;
      positionTraces.push({
        position: [i, j],
        traces: getPossibleTraces([i, j], board),
      });
    }
  }

  return positionTraces.sort((a, b) => a.traces.length - b.traces.length);
};

const buildBoard = (board, validTraces) => {
  const potentialBoard = buildPotentialBoard(board, true);
  if (!potentialBoard) return null;
  if (isSingleConnectedCircuit(potentialBoard, validTraces))
    return potentialBoard;

  const sortedPositionTraces = getSortedPositionTraces(potentialBoard);
  if (sortedPositionTraces.length === 0) return null;

  const { position, traces } = sortedPositionTraces[0];

  for (const trace of traces) {
    potentialBoard[position[0]][position[1]] = trace;
    if (createsClosedCircuit(potentialBoard, position)) continue;

    const newBoard = buildBoard(potentialBoard, validTraces);
    if (newBoard) return newBoard;
  }

  return null;
};

const part2 = () => {
  const board = readData();
  const validTraces = countValidTraces(board);
  const newBoard = buildBoard(board, validTraces);
  return getBoardPrintTime(newBoard);
};

console.log(part1());
console.log(part2());
