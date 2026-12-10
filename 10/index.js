import fs from "fs";

const readData = () => {
  const data = fs.readFileSync("10/input.txt", "utf8");
  const parts = data.split("\n\n").map((part) => part.split("\n"));

  return parts.map((part) => {
    const robots = [];
    const shelters = [];
    for (let i = 0; i < part.length; i++) {
      for (let j = 0; j < part[i].length; j++) {
        if (part[i][j] === "@") {
          robots.push([i, j]);
        } else if (part[i][j] === "S") {
          shelters.push([i, j]);
        }
      }
    }

    return {
      map: part,
      robots,
      shelters,
    };
  });
};

// Part 1
const solveForBot = (map, robot, shelters) => {
  const visited = new Set();
  const queue = [[robot, 0]];

  while (queue.length > 0) {
    const [current, distance] = queue.shift();
    visited.add(`${current[0]},${current[1]}`);
    if (
      shelters.some(
        (shelter) => shelter[0] === current[0] && shelter[1] === current[1],
      )
    ) {
      return distance;
    }

    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const [nx, ny] = [current[0] + dx, current[1] + dy];
      if (nx < 0 || ny < 0 || nx >= map.length || ny >= map[0].length) continue;
      if (map[nx][ny] === "#") continue;
      if (visited.has(`${nx},${ny}`)) continue;
      queue.push([[nx, ny], distance + 1]);
    }
  }

  return Infinity;
};

const solve = (data) => {
  const { map, robots, shelters } = data;
  let total = 0;
  for (const robot of robots) total += solveForBot(map, robot, shelters);
  return total;
};

const part1 = () => {
  const data = readData();
  let total = 1;
  for (const elem of data) {
    total *= solve(elem);
  }
  return total;
};

// Part 2
class MinHeap {
  constructor() {
    this.items = [];
  }

  push(item) {
    this.items.push(item);
    let index = this.items.length - 1;

    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.items[parentIndex].priority <= item.priority) break;
      this.items[index] = this.items[parentIndex];
      index = parentIndex;
    }

    this.items[index] = item;
  }

  pop() {
    const root = this.items[0];
    const last = this.items.pop();
    if (this.items.length === 0) return root;

    let index = 0;
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      if (left >= this.items.length) break;

      const smallest =
        right < this.items.length &&
        this.items[right].priority < this.items[left].priority
          ? right
          : left;

      if (this.items[smallest].priority >= last.priority) break;
      this.items[index] = this.items[smallest];
      index = smallest;
    }

    this.items[index] = last;
    return root;
  }

  get length() {
    return this.items.length;
  }
}

const precomputeShelterDistances = (map, shelter) => {
  const distances = {};
  const queue = [[shelter, 0]];

  while (queue.length > 0) {
    const [current, distance] = queue.shift();
    distances[current.join(",")] = distance;
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const [nx, ny] = [current[0] + dx, current[1] + dy];
      if (nx < 0 || ny < 0 || nx >= map.length || ny >= map[0].length) continue;
      if (map[nx][ny] === "#") continue;
      if (distances[`${nx},${ny}`] != null) continue;
      queue.push([[nx, ny], distance + 1]);
    }
  }
  return distances;
};

const precomputeDistances = (map, shelters) => {
  let distances = {};

  for (const shelter of shelters) {
    distances = { ...distances, ...precomputeShelterDistances(map, shelter) };
  }

  return distances;
};

const areAllRobotsAtShelters = (robots, shelters) => {
  return robots.every((robot) =>
    shelters.some(
      (shelter) => shelter[0] === robot[0] && shelter[1] === robot[1],
    ),
  );
};

const getPotentialMoves = (robots, map) => {
  const moves = [];

  for (const [dx, dy] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    for (const robot of robots) {
      const [nx, ny] = [robot[0] + dx, robot[1] + dy];
      if (nx < 0 || ny < 0 || nx >= map.length || ny >= map[0].length) continue;
      if (map[nx][ny] === "#") continue;
      moves.push([dx, dy]);
      break;
    }
  }
  return moves;
};

const moveRobots = (robots, move, map) => {
  return robots.map((robot) => {
    const [nx, ny] = [robot[0] + move[0], robot[1] + move[1]];
    if (nx < 0 || ny < 0 || nx >= map.length || ny >= map[0].length)
      return robot;
    if (map[nx][ny] === "#") return robot;
    return [nx, ny];
  });
};

const getKey = (robots) => {
  return robots.map((robot) => robot.join(",")).join(",");
};

const solveForBots = (map, robots, shelters) => {
  const distances = precomputeDistances(map, shelters);
  const visited = { [getKey(robots)]: 0 };

  const heap = new MinHeap();
  heap.push({
    robots,
    moveCount: 0,
    priority: Math.max(...robots.map((robot) => distances[robot.join(",")])),
  });

  while (heap.length > 0) {
    const current = heap.pop();

    if (visited[getKey(current.robots)] < current.moveCount) continue;
    if (areAllRobotsAtShelters(current.robots, shelters))
      return current.moveCount;

    for (const move of getPotentialMoves(current.robots, map)) {
      const nextRobots = moveRobots(current.robots, move, map);
      const key = getKey(nextRobots);

      if (visited[key] != null && visited[key] <= current.moveCount + 1)
        continue;
      visited[key] = current.moveCount + 1;
      heap.push({
        robots: nextRobots,
        moveCount: current.moveCount + 1,
        priority:
          Math.max(...nextRobots.map((robot) => distances[robot.join(",")])) +
          current.moveCount +
          1,
      });
    }
  }

  return null;
};

const part2 = () => {
  const data = readData();
  let total = 1;
  for (const elem of data) {
    total *= solveForBots(elem.map, elem.robots, elem.shelters);
  }
  return total;
};

console.log(part1());
console.log(part2());
