import fs from 'fs'

// Utils
const readData = () => {
    const data = fs.readFileSync('12/input.txt', 'utf-8')
    const elems = data.split('\n\n')
    const parsedData = {}

    for (let i = 0; i < elems.length; i += 3) {
        const [roomName, recursiveRoom, normalizerRoom] = elems.slice(i, i + 3)
        const roomLetter = roomName.match(/Room "(.*)"/)[1]
        parsedData[roomLetter] = {
            recursiveRoom: recursiveRoom.split('\n'),
            normalizedRoom: normalizerRoom.split('\n')
        }
    }
    return parsedData
}


const findSidePotentialConnections = (normalizedRoom) => {
    const coords = []
    for (let i = 0; i < normalizedRoom.length; i++) {
        if (normalizedRoom[i][0] === ".") coords.push([i, 0])
        if (normalizedRoom[i][normalizedRoom[i].length - 1] === ".") coords.push([i, normalizedRoom[i].length - 1])
    }
    for (let j = 0; j < normalizedRoom[0].length; j++) {
        if (normalizedRoom[0][j] === ".") coords.push([0, j])
        if (normalizedRoom[normalizedRoom.length - 1][j] === ".") coords.push([normalizedRoom.length - 1, j])
    }
    return coords
}

const buildWeight = (normalizedRoom) => {
    const weights = {}
    const points = findSidePotentialConnections(normalizedRoom).map(([row, col]) => {
        const direction = row === 0 ? "up"
            : row === normalizedRoom.length - 1 ? "down"
                : col === 0 ? "left" : "right"
        return [[row, col], direction]
    })

    for (const [point, originDirection] of points) {
        for (const [, targetDirection] of points) {
            weights[`${originDirection}-${targetDirection}`] = originDirection === targetDirection ? 0 : Infinity
        }
        const queue = [[point, 0]]
        const visited = new Set([`${point[0]},${point[1]}`])
        while (queue.length > 0) {
            const [[row, col], dist] = queue.shift()
            for (const [[pRow, pCol], targetDirection] of points) {
                if (pRow === row && pCol === col) {
                    weights[`${originDirection}-${targetDirection}`] = dist
                }
            }

            for (const [dRow, dCol] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                const nX = row + dRow
                const nY = col + dCol
                if (nX < 0 || nX >= normalizedRoom.length || nY < 0 || nY >= normalizedRoom[0].length) continue
                if (normalizedRoom[nX][nY] === "#") continue
                if (visited.has(`${nX},${nY}`)) continue
                visited.add(`${nX},${nY}`)
                queue.push([[nX, nY], dist + 1])
            }
        }
    }
    return weights
}

const getWeightsFromDirection = (fromDirection, weights) => {
    const directionWeights = {}
    for (const [key, value] of Object.entries(weights)) {
        const [originDirection, targetDirection] = key.split("-")
        if (originDirection === fromDirection) directionWeights[targetDirection] = value
    }
    return Object.keys(directionWeights).length === 0 ? null : directionWeights
}

const getOppositeDirection = (direction) => {
    if (direction === "up") return "down"
    if (direction === "down") return "up"
    if (direction === "left") return "right"
    if (direction === "right") return "left"
    throw new Error(`Invalid direction: ${direction}`)
}

const getNextFromDirection = (i, j, direction) => {
    if (direction === "up") return [i - 1, j]
    if (direction === "down") return [i + 1, j]
    if (direction === "left") return [i, j - 1]
    if (direction === "right") return [i, j + 1]
    throw new Error(`Invalid direction: ${direction}`)
}

const buildRecursiveLevelWeights = (recursiveRoom, weights) => {
    const middleRow = Math.floor(recursiveRoom.length / 2)
    const middleCol = Math.floor(recursiveRoom[0].length / 2)
    const startingPoints = [
        [[middleRow, 0], "left"],
        [[middleRow, recursiveRoom[0].length - 1], "right"],
        [[0, middleCol], "up"],
        [[recursiveRoom.length - 1, middleCol], "down"]
    ]
    const roomWeights = {}
    for (const [, originDirection] of startingPoints) {
        for (const [, targetDirection] of startingPoints) {
            roomWeights[`${originDirection}-${targetDirection}`] = originDirection === targetDirection ? 0 : Infinity
        }
    }

    for (const [startingCoords, originDirection] of startingPoints) {
        const queue = [[startingCoords, originDirection, 0]]
        const distances = new Map([[`${startingCoords},${originDirection}`, 0]])

        while (queue.length > 0) {
            queue.sort((a, b) => a[2] - b[2])
            const [[row, col], fromDirection, dist] = queue.shift()
            if (dist !== distances.get(`${row},${col},${fromDirection}`)) continue

            const currentRoom = recursiveRoom[row][col]
            const currentWeights = getWeightsFromDirection(fromDirection, weights[currentRoom])
            if (currentWeights === null) throw new Error(`Missing ${fromDirection} doorway for room ${currentRoom}`)

            for (const [targetDirection, value] of Object.entries(currentWeights)) {
                if (!Number.isFinite(value)) continue
                const next = getNextFromDirection(row, col, targetDirection)
                const distanceToExit = dist + value

                if (next[0] < 0 || next[0] >= recursiveRoom.length || next[1] < 0 || next[1] >= recursiveRoom[0].length) {
                    const [[targetRow, targetCol]] = startingPoints.find(([, direction]) => direction === targetDirection)
                    if (row === targetRow && col === targetCol) {
                        const resultKey = `${originDirection}-${targetDirection}`
                        roomWeights[resultKey] = Math.min(roomWeights[resultKey], distanceToExit)
                    }
                    continue
                }

                const nextDirection = getOppositeDirection(targetDirection)
                const nextKey = `${next[0]},${next[1]},${nextDirection}`
                const nextDistance = distanceToExit + 1
                if (nextDistance >= (distances.get(nextKey) ?? Infinity)) continue

                distances.set(nextKey, nextDistance)
                queue.push([next, nextDirection, nextDistance])
            }
        }
    }
    return roomWeights
}

const buildWeights = (rooms) => {
    const allWeights = {}
    for (const [roomName, room] of Object.entries(rooms)) {
        allWeights[roomName] = buildWeight(room.normalizedRoom)
    }
    return allWeights
}

const part1 = () => {
    const rooms = readData()
    let weights = buildWeights(rooms)

    for (let i = 0; i < 9; i++) {
        const nextWeights = {}
        for (const [roomName, room] of Object.entries(rooms)) {
            nextWeights[roomName] = buildRecursiveLevelWeights(room.recursiveRoom, weights)
        }
        weights = nextWeights
    }

    return weights["T"]["left-right"]
}

console.log(part1())