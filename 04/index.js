import fs from "fs";

const readData = () => {
  return fs.readFileSync("04/input.txt", "utf8").split("\n");
};

const checkSlotsWithSize = (barcode, size) => {
  for (let i = 0; i < size; i++) {
    let slotLetters = new Set();
    for (let j = i; j < barcode.length; j += size) {
      if (barcode[j] !== "?") slotLetters.add(barcode[j]);
      if (slotLetters.size > 1) return false;
    }
  }
  return true;
};

const getSlotSizeForBarcode = (barcode) => {
  for (let i = 1; i <= barcode.length; i++) {
    if (checkSlotsWithSize(barcode, i)) return i;
  }
  return null;
};

const solvePart1 = () => {
  const data = readData();
  let count = 0;

  for (const line of data) {
    const size = getSlotSizeForBarcode(line);
    count += size;
  }

  return count;
};

const solvePart2 = () => {
  const data = readData();
  const line = data.join("");
  return getSlotSizeForBarcode(line);
};

console.log(solvePart1());
console.log(solvePart2());
