import fs from 'fs'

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

console.log(part1())