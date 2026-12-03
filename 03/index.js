import fs from "fs";

const readData = () => {
  return fs
    .readFileSync("03/input.txt", "utf-8")
    .split("\n")
    .map((line) => line.split(""));
};

// Part 1
const findMatches = (data, i, j) => {
  const row = data[i];
  let count = 0;
  for (let k = j + 1; k < row.length; k++) {
    if (row[k] === ".") continue;
    const distance = k - j;

    const bottomRow = i + distance;
    if (bottomRow >= data.length) continue;
    if (data[bottomRow][j] === "#" && data[bottomRow][k] === "#") count++;
  }

  return count;
};

// Part 2
const findMatchesInAnyAngle = (data, startingI, startingJ) => {
  let count = 0;

  for (let i = startingI; i < data.length; i++) {
    for (let j = startingJ + 1; j < data[i].length; j++) {
      if (data[i][j] === ".") continue;
      // 1. Now we have the top right corner of the square independent of the angle
      // 2. To get the other 2 we calculate the distance between the points we have right now
      const distanceI = i - startingI;
      const distanceJ = j - startingJ;
      // 3. To get the point number 3 we move from the newly found point in the direction of the angle
      const potentialPoint3I = i + distanceJ;
      const potentialPoint3J = j - distanceI;
      if (
        potentialPoint3I >= data.length ||
        potentialPoint3J >= data[potentialPoint3I].length
      )
        continue;
      if (data[potentialPoint3I][potentialPoint3J] === ".") continue;

      // 4. To get the point number 4 we move from the original point in the direction of the angle
      const potentialPoint4I = startingI + distanceJ;
      const potentialPoint4J = startingJ - distanceI;
      if (
        potentialPoint4I >= data.length ||
        potentialPoint4J >= data[potentialPoint4I].length
      )
        continue;
      if (data[potentialPoint4I][potentialPoint4J] === "#") {
        count++;
      }
    }
  }

  return count;
};

// Util
const solve = (countFn) => {
  const data = readData();
  let matches = 0;
  for (let i = 0; i < data.length - 1; i++) {
    for (let j = 0; j < data[i].length - 1; j++) {
      if (data[i][j] === "#") matches += countFn(data, i, j);
    }
  }
  return matches;
};

console.log(solve(findMatches));
console.log(solve(findMatchesInAnyAngle));
