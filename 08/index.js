import fs from 'fs'

const readData = () => {
    const data = fs.readFileSync('08/input.txt', 'utf-8').split('\n')
    const seed = data[0].split(": ")[1].trim()
    const start = Number(data[1].split(": ")[1])
    const length = Number(data[2].split(": ")[1])
    return { seed, start, length }
}

const getCharAt = (seed, position) => {
    if (position < seed.length)
        return seed[position]

    const q = position - seed.length
    let step = Math.floor((Math.sqrt(1 + 8 * q) - 1) / 2)

    while ((step + 1) * (step + 2) / 2 <= q) step++
    while (step * (step + 1) / 2 > q) step--

    const offset = q - step * (step + 1) / 2
    return getCharAt(seed, 2 * step - offset)
}

const getResultFor = (seed, start, length) => {
    let result = ""
    for (let i = start - 1; i < start - 1 + length; i++) result += getCharAt(seed, i)
    return result
}

const part1 = () => {
    const { seed, start, length } = readData()
    return getResultFor(seed, start, length)
}

const part2 = () => {
    const { seed, start, length } = readData()
    const realStart = start + 100000000000000
    return getResultFor(seed, realStart, length)
}


console.log(part1())
console.log(part2())