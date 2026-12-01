import fs from "fs";

const readData = () => {
  const data = fs.readFileSync("01/input.txt", "utf-8");
  const lines = data.split("\n");
  return lines.map(Number);
};

const getSortedItems = () => {
  const data = readData();
  const repeated = {};

  for (const item of data) {
    if (!repeated[item]) repeated[item] = 1;
    else repeated[item]++;
  }

  const sortedItems = [];
  for (const item in repeated) {
    sortedItems.push({ item, count: repeated[item] });
  }

  sortedItems.sort((a, b) => b.count - a.count);
  return sortedItems;
};

const solvePart1 = () => {
  const items = getSortedItems();
  return items[0].item * items[1].item * items[2].item;
};

const solvePart2 = () => {
  const items = getSortedItems();
  return items.at(-1).item * items.at(-2).item * items.at(-3).item;
};

console.log(solvePart1());
console.log(solvePart2());
