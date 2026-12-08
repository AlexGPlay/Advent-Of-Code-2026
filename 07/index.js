import fs from 'fs'

const getParsedElem = (line, keys) => {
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

        if (!keys[dependency] && keys[key] > 1) {
            return {
                key: dependency,
                dependencies: [key],
                type: 'from',
                position: position.map(p => p * -1)
            }
        }

        return {
            key,
            dependencies: [dependency],
            type: 'from',
            position
        }
    }
    else if (line.includes('between')) {
        const dependencies = [rest.at(-3).trim(), rest.at(-1).trim()]
        if (dependencies.includes('X')) {
            console.log('test')
        }

        const missingDependency = dependencies.find(dep => !keys[dep])
        if (missingDependency && keys[key] > 1) {
            return {
                key: missingDependency,
                dependencies: [...dependencies.filter(dep => dep !== missingDependency), key],
                type: 'opposite',
                center: key,
                opposite: dependencies.find(dep => dep !== missingDependency)
            }
        }

        return {
            key,
            dependencies: [rest.at(-3).trim(), rest.at(-1).trim()],
            type: 'between'
        }
    }
}

const readData = () => {
    const lines = fs.readFileSync('07/input.txt', 'utf-8').split('\n')
    const keys = {}
    for (const line of lines) {
        const [key] = line.split(' ')
        if (!keys[key]) keys[key] = 0
        keys[key]++
    }

    const data = []
    const dependencyList = []
    for (const line of lines) {
        const [originalKey] = line.split(' ')
        const parsedElem = getParsedElem(line, keys)
        if (parsedElem.key !== originalKey) {
            keys[originalKey]--;
            keys[parsedElem.key] = (keys[parsedElem.key] || 0) + 1
        }

        dependencyList.push(...(parsedElem.dependencies.map(dep => ({ dependency: dep, foundIn: parsedElem.key }))))
        data.push(parsedElem)
    }

    return { data }
}

const findPosition = (position) => {
    const { data } = readData()
    const positions = {}

    const areDependenciesReady = (dependencies) => {
        return dependencies.every(dep => positions[dep])
    }

    const pending = [position]

    while (pending.length > 0) {
        const current = pending.shift()
        if (positions[current]) continue

        const info = data.find(elem => elem.key === current)
        if (!info) continue

        if (info.type === 'at') positions[current] = info.position
        else if (info.type === 'from') {
            if (!areDependenciesReady(info.dependencies)) {
                pending.unshift(...info.dependencies, current)
                continue
            }
            const [from] = info.dependencies
            const [x, y] = positions[from]
            positions[current] = [x + info.position[0], y + info.position[1]]
        }
        else if (info.type === 'between') {
            if (!areDependenciesReady(info.dependencies)) {
                pending.unshift(...info.dependencies, current)
                continue
            }
            const [first, second] = info.dependencies
            const [x1, y1] = positions[first]
            const [x2, y2] = positions[second]
            positions[current] = [(x1 + x2) / 2, (y1 + y2) / 2]
        }
        else if (info.type === 'opposite') {
            if (!areDependenciesReady(info.dependencies)) {
                pending.unshift(...info.dependencies, current)
                continue
            }
            const [first, second] = info.dependencies
            const [x1, y1] = positions[first]
            const [x2, y2] = positions[second]
            positions[current] = [x1 - (x2 - x1), y1 - (y2 - y1)]
        }
    }
    return positions[position].join(',')
}

const part1 = () => findPosition('SHOVEL')
const part2 = () => findPosition('X')

// console.log(part1())
console.log(part2())