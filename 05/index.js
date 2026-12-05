import fs from 'fs'

const readData = () => {
    const data = fs.readFileSync('./05/input.txt', 'utf-8')
    return data.split(" ").map(elem => elem.replaceAll('[', '').replaceAll(']', ''))
}

const calculate = (value, elem) => {
    if (elem.startsWith('*')) {
        return value * parseInt(elem.slice(1))
    }
    if (elem.startsWith('/')) {
        return Math.floor(value / parseInt(elem.slice(1)))
    }
    if (elem.includes("->")) {
        const [from, to] = elem.split("->").map(str => str.trim())
        return parseInt(value.toString().replaceAll(from, to))
    }
    if (elem === 'oct') {
        return parseInt(value.toString(8))
    }
    if (elem === 'bksp') {
        const strValue = value.toString()
        const res = parseInt(strValue.slice(0, strValue.length - 1))
        if (isNaN(res)) return 0
        return res
    }
    return value * 10 + parseInt(elem)
}

const calculateAll = (elems, keys) => {
    const results = new Set()
    for (const key of keys) {
        for (const elem of elems) {
            results.add(calculate(elem, key))
        }
    }
    return [...results]
}

const part1 = () => {
    const data = readData()
    let results = [0]

    for (let i = 0; i < 3; i++) results = calculateAll(results, data)

    let sum = 0;
    for (const result of results) sum += result
    return sum
}

const calculateWithDigitsLimit = (elems, keys) => {
    const results = new Set()
    for (const key of keys) {
        for (const elem of elems) {
            const result = calculate(elem, key)
            if (result >= 10_000) results.add(elem)
            else results.add(result)
        }
    }
    return [...results]
}

const part2 = () => {
    const data = readData()
    let results = [0]

    for (let i = 0; i < 20; i++) results = calculateWithDigitsLimit(results, data)

    let sum = 0;
    for (const result of results) sum += result
    return sum
}

console.log(part1())
console.log(part2())