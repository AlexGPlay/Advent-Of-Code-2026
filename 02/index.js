import fs from "fs";

const readData = () => {
  return fs.readFileSync("02/input.txt", "utf-8");
};

const PATTERN = "roygbv";

const getDistance = (currentIndex, nextIndex) => {
  if (nextIndex === currentIndex) return PATTERN.length;
  else if (nextIndex > currentIndex) return nextIndex - currentIndex;
  else return PATTERN.length - currentIndex + nextIndex;
};

const solvePart1 = () => {
  const data = readData();

  let currentIndex = 0;

  let traveledDistance = 0;
  for (const nextChar of data) {
    const nextIndex = PATTERN.indexOf(nextChar);
    traveledDistance += getDistance(currentIndex, nextIndex);
    currentIndex = nextIndex;
  }

  return traveledDistance;
};

const solvePart2 = () => {
  const data = readData();
  const availableColors = {};
  for (const l of data) {
    if (!availableColors[l]) availableColors[l] = 0;
    availableColors[l]++;
  }

  let traveledDistance = 0;
  let currentIndex = 0;
  while (Object.keys(availableColors).length > 0) {
    const availableMovements = [];
    for (const color in availableColors) {
      if (availableColors[color] > 0) {
        availableMovements.push(color);
      }
    }

    let biggestMovement = 0;
    let biggestMovementColor = "";
    for (const movement of availableMovements) {
      const movementDistance = getDistance(
        currentIndex,
        PATTERN.indexOf(movement),
      );
      if (movementDistance > biggestMovement) {
        biggestMovement = movementDistance;
        biggestMovementColor = movement;
      }
    }

    traveledDistance += biggestMovement;
    currentIndex = PATTERN.indexOf(biggestMovementColor);
    availableColors[biggestMovementColor]--;
    if (availableColors[biggestMovementColor] === 0) {
      delete availableColors[biggestMovementColor];
    }
  }

  return traveledDistance;
};

console.log(solvePart1());
console.log(solvePart2());
