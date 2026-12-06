import fs from 'fs'

const readData = () => {
    const data = fs.readFileSync('06/input.txt', 'utf-8')
    const parsedData = data.split('\n').map(line => {
        const [from, to] = line.split('-')
        const toElems = to.split(",").map(Number)
        return { from: Number(from), to: toElems }
    })

    const connections = {}
    for (const { from, to } of parsedData) {
        if (!connections[from]) connections[from] = to
        else connections[from] = connections[from].concat(to)

        for (const toElem of to) {
            if (!connections[toElem]) connections[toElem] = [from]
            else connections[toElem] = connections[toElem].concat(from)
        }
    }
    return connections
}

const findCorners = (connections) => {
    const corners = []
    for (const [key] of Object.entries(connections))
        if (isCorner(Number(key), connections)) corners.push(Number(key))
    return corners
}

const isCorner = (elem, connections) => {
    const elemConnections = connections[elem]
    return elemConnections.length === 2
}

const isSide = (elem, connections) => {
    const elemConnections = connections[elem]
    return elemConnections.length === 3
}

// Part 1
const buildDistances = (elems, connections) => {
    const allDistances = {}
    for (const corner of elems) {
        const distances = { 0: new Set([corner]) }
        const visited = new Set()
        visited.add(corner)
        const next = [[corner, 0]]
        while (next.length > 0) {
            const [current, depth] = next.shift()
            const currentConnections = connections[current]
            for (const currentConnection of currentConnections) {
                if (visited.has(currentConnection)) continue
                if (!distances[depth + 1]) distances[depth + 1] = new Set()
                distances[depth + 1].add(currentConnection)
                visited.add(currentConnection)
                next.push([currentConnection, depth + 1])
            }
        }
        allDistances[corner] = distances
    }
    return allDistances
}

const buildFullSide = (corner, connections) => {
    const oneSide = connections[corner][0]

    const side = [corner, oneSide]
    while (!isCorner(side[side.length - 1], connections)) {
        const currentElemConnections = connections[side[side.length - 1]]
        const nextSide = currentElemConnections.find(conn => !side.includes(conn) && (isSide(conn, connections) || isCorner(conn, connections)))
        side.push(nextSide)
    }

    return side
}

const part1 = () => {
    const connections = readData()

    const side = buildFullSide(findCorners(connections)[0], connections)
    const neededSize = side.length - 1

    const corners = findCorners(connections)
    const allDistances = Object.values(buildDistances(corners, connections))

    const repetitions = {}
    for (const distance of allDistances) {
        const distanceElems = distance[neededSize]
        for (const distanceElem of distanceElems) {
            if (!repetitions[distanceElem]) repetitions[distanceElem] = 0
            repetitions[distanceElem]++
        }
    }

    for (const repetition in repetitions) {
        if (repetitions[repetition] === corners.length) {
            return repetition
        }
    }

    return null
}

// Part 2
const findTargetDistance = (distances, target) => {
    for (const [distance, elems] of Object.entries(distances)) {
        if (elems.has(target)) return Number(distance)
    }
}

const calculatePotentialPositions = (from, distance) => {
    const positions = new Set()

    for (let i = 0; i <= distance; i++) {
        const j = distance - i
        positions.add([from[0] + i, from[1] + j].join(','))
        positions.add([from[0] + i, from[1] - j].join(','))
        positions.add([from[0] - i, from[1] + j].join(','))
        positions.add([from[0] - i, from[1] - j].join(','))
    }

    return Array.from(positions)
}

const findRepeatedPositions = (potentialPositions) => {
    const potentialAnswers = []
    const elems = {}
    for (const values of Object.values(potentialPositions)) {
        for (const value of values) {
            const key = value
            if (!elems[value]) elems[key] = 0
            elems[key]++
            if (elems[key] === Object.keys(potentialPositions).length) potentialAnswers.push(key)
        }
    }

    return potentialAnswers
}

const findCornerSquares = (filteredPositions, corners, size, distances) => {
    const origin = corners[0]
    const adjacent = corners.filter(
        corner => corner !== origin &&
            findTargetDistance(distances, corner) === size
    )

    const [first, second] = adjacent
    const opposite = corners.find(
        corner => corner !== origin && !adjacent.includes(corner)
    )
    const candidates = Object.fromEntries(
        corners.map(corner => [corner, new Set(filteredPositions[corner])])
    )
    const directions = [[size, 0], [-size, 0], [0, size], [0, -size]]
    const squares = []

    for (const position of candidates[origin]) {
        const [x, y] = position.split(',').map(Number)

        for (const [dx, dy] of directions) {
            for (const [ux, uy] of [[-dy, dx], [dy, -dx]]) {
                const a = `${x + dx},${y + dy}`
                const b = `${x + ux},${y + uy}`
                const c = `${x + dx + ux},${y + dy + uy}`

                if (candidates[first].has(a) &&
                    candidates[second].has(b) &&
                    candidates[opposite].has(c)) {
                    squares.push({
                        [origin]: position,
                        [first]: a,
                        [second]: b,
                        [opposite]: c,
                    })
                }
            }
        }
    }

    return squares
}

const calculateLocalGridCoordinates = (connections, distances, coords) => {
    const corners = findCorners(connections)
    const cornersToCoordsDistances = {}
    for (const coord of Object.keys(coords)) {
        const coordDistances = distances[coord]
        for (const [distance, elems] of Object.entries(coordDistances)) {
            const cornerElems = [...elems].filter(e => corners.includes(Number(e)))
            for (const cornerElem of cornerElems) {
                if (!cornersToCoordsDistances[coord]) cornersToCoordsDistances[coord] = {}
                cornersToCoordsDistances[coord][cornerElem] = Number(distance)
            }
        }

    }

    const potentialPositions = {}
    for (const coord of Object.keys(coords)) {
        for (const elems of Object.keys(cornersToCoordsDistances[coord])) {
            if (!potentialPositions[elems]) potentialPositions[elems] = {}
            if (!potentialPositions[elems][coord]) potentialPositions[elems][coord] = []
            potentialPositions[elems][coord].push(...calculatePotentialPositions(coords[coord], cornersToCoordsDistances[coord][elems]))
        }
    }

    const filteredPositions = {}
    for (const coord of corners) {
        filteredPositions[coord] = findRepeatedPositions(potentialPositions[coord])
    }

    const size = buildFullSide(corners[0], connections).length - 1
    const cornerDistances = buildDistances([corners[0]], connections)[corners[0]]
    const squares = findCornerSquares(filteredPositions, corners, size, cornerDistances)
    return squares[0]
}

const part2 = () => {
    const target = 2026
    const givenCoords = { 1: [47, 30], 2: [29, 59], 3: [56, 35] }
    const connections = readData()
    const distances = buildDistances(Object.keys(givenCoords).map(Number), connections)
    const cornerCoords = calculateLocalGridCoordinates(connections, distances, givenCoords)

    const potentialPositions = {}
    for (const elems of Object.keys(givenCoords)) {
        const distance = findTargetDistance(distances[elems], target)
        potentialPositions[elems] = calculatePotentialPositions(givenCoords[elems], distance)
    }
    const corners = Object.keys(cornerCoords).map(Number)
    const cornerDistances = buildDistances(corners, connections)
    for (const corner of corners) {
        const distance = findTargetDistance(cornerDistances[corner], target)
        const coords = cornerCoords[corner].split(',').map(Number)
        potentialPositions[`corner-${corner}`] = calculatePotentialPositions(coords, distance)
    }

    const repeatedPosition = findRepeatedPositions(potentialPositions)
    return repeatedPosition
}

console.log(part1())
console.log(part2())