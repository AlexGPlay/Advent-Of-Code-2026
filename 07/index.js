import fs from 'fs'
import { init, killThreads } from 'z3-solver'

const getParsedElem = (line) => {
    const [key, ...rest] = line.split(' ')

    if (line.includes('at')) {
        return {
            key,
            dependencies: [],
            type: 'at',
            position: rest.at(-1).split(",").map(Number)
        }
    }
    else if (line.includes('from')) {
        const dependency = rest.at(-1).trim()
        const position = rest.at(1).split(",").map(Number)

        return {
            key,
            dependencies: [dependency],
            type: 'from',
            position,
        }
    }
    else if (line.includes('between')) {
        const dependencies = [rest.at(-3).trim(), rest.at(-1).trim()]

        return {
            key,
            dependencies,
            type: 'between',
        }
    }
}

const readData = () => {
    const lines = fs.readFileSync('07/input.txt', 'utf-8').split('\n')

    const data = []

    for (const line of lines) {
        const parsedElem = getParsedElem(line)
        data.push(parsedElem)
    }

    return { data }
}

// Part 1
const findPositionRec = (data, position, positions = {}, searchStack = []) => {
    const dataInfo = data.filter(elem => elem.key === position)
    const hasAt = dataInfo.some(elem => elem.type === 'at')
    if (hasAt) {
        positions[position] = dataInfo.find(elem => elem.type === 'at').position
        return positions
    }

    for (const elem of dataInfo) {
        const isAlreadySearchingSearchElems = elem.dependencies.some(dep => searchStack.includes(dep))
        if (isAlreadySearchingSearchElems) continue

        for (const dependency of elem.dependencies) {
            if (positions[dependency]) continue
            positions = findPositionRec(data, dependency, positions, [...searchStack, dependency])
        }

        if (elem.dependencies.some(dep => !positions[dep])) continue

        if (elem.type === 'from') {
            const [from] = elem.dependencies
            const [x, y] = positions[from]
            positions[elem.key] = [x + elem.position[0], y + elem.position[1]]
        }
        else if (elem.type === 'between') {
            const [first, second] = elem.dependencies
            const [x1, y1] = positions[first]
            const [x2, y2] = positions[second]
            positions[elem.key] = [(x1 + x2) / 2, (y1 + y2) / 2]
        }
    }
    return positions
}

const findPosition = (position) => {
    const { data } = readData()
    const coords = findPositionRec(data, position, {}, [position])
    return coords[position].join(',')
}

const part1 = () => findPosition('SHOVEL')

// Part 2
const findPositionWithZ3 = async (data, position) => {
    const api = await init()

    try {
        const { Solver, Real, Or } = new api.Context('locations')
        const solver = new Solver()
        const positions = new Map()
        const getPosition = (key) => {
            if (!positions.has(key)) {
                positions.set(key, [Real.const(`${key}_x`), Real.const(`${key}_y`)])
            }
            return positions.get(key)
        }

        for (const elem of data) {
            const coords = getPosition(elem.key)
            const dependencies = elem.dependencies.map(getPosition)

            for (let axis = 0; axis < 2; axis++) {
                if (elem.type === 'at') {
                    solver.add(coords[axis].eq(elem.position[axis]))
                }
                else if (elem.type === 'from') {
                    solver.add(coords[axis].eq(dependencies[0][axis].add(elem.position[axis])))
                }
                else if (elem.type === 'between') {
                    solver.add(coords[axis].mul(2).eq(dependencies[0][axis].add(dependencies[1][axis])))
                }
            }
        }

        const target = getPosition(position)
        await solver.check()
        const model = solver.model()
        const coords = target.map(coord => model.eval(coord, true))

        // Other locations may be unknown, but the requested coordinates must be unique.
        solver.add(Or(...target.map((coord, axis) => coord.neq(coords[axis]))))
        await solver.check()
        return coords.map(coord => {
            const { numerator, denominator } = coord.value()
            return denominator === 1n ? numerator.toString() : `${numerator}/${denominator}`
        }).join(',')
    } finally {
        await killThreads(api.em)
    }
}

const part2 = async () => {
    const { data } = readData()
    return findPositionWithZ3(data, 'X')
}

// General
console.log(part1())
console.log(await part2())