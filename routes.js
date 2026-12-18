
import { randomUUID } from 'node:crypto'
import { tasks } from './database.js'

export async function routes(req, res) {
    const { method, url } = req

    if (method === 'GET' && url.startsWith('/tasks')) {
        const urlObject = new URL(req.url, 'http://localhost:3333')

        const title = urlObject.searchParams.get('title')
        const description = urlObject.searchParams.get('description')

        let filteredTasks = tasks

        if (title) {
            filteredTasks = filteredTasks.filter(task =>
                task.title.toLowerCase().includes(title.toLowerCase())
            )
        }

        if (description) {
            filteredTasks = filteredTasks.filter(task =>
                task.description.toLowerCase().includes(description.toLowerCase())
            )
        }

        return res
            .writeHead(200, { 'Content-Type': 'application/json' })
            .end(JSON.stringify(filteredTasks))
    }

    if (method === 'POST' && url === '/tasks') {
        const chunks = []

        for await (const chunk of req) {
            chunks.push(chunk)
        }

        const body = JSON.parse(Buffer.concat(chunks).toString())

        const { title, description } = body

        const task = {
            id: randomUUID(),
            title,
            description,
            completed_at: null,
            created_at: new Date(),
            updated_at: new Date()
        }

        tasks.push(task)

        return res
            .writeHead(201, { 'Content-Type': 'application/json' })
            .end(JSON.stringify(task))
    }

    if (method === 'PUT' && url.startsWith('/tasks/')) {
        const id = url.split('/')[2]

        const task = tasks.find(task => task.id === id)

        if (!task) {
            return res.writeHead(404).end('Tarefa nao existe')
        }

        const chunks = []

        for await (const chunk of req) {
            chunks.push(chunk)
        }

        const body = JSON.parse(Buffer.concat(chunks).toString())

        const { title, description } = body

        if (title !== undefined) {
            task.title = title
        }

        if (description !== undefined) {
            task.description = description
        }

        task.updated_at = new Date()

        return res
            .writeHead(200, { 'Content-Type': 'application/json' })
            .end(JSON.stringify(task))
    }

    if (method === 'PATCH' && url.endsWith('/completea')) {
        const id = url.split('/')[2]

        const task = tasks.find(task => task.id === id)

        if (!task) {
            return res.writeHead(404).end('Tarefa nao existe')
        }

        if (task.completed_at === null) {
            task.completed_at = new Date()
        } else {
            task.completed_at = null
        }

        task.updated_at = new Date()

        return res
            .writeHead(200, { 'Content-Type': 'application/json' })
            .end(JSON.stringify(task))
    }

    if (method === 'DELETE' && url.startsWith('/tasks/')) {
        const id = url.split('/')[2]

        const taskIndex = tasks.findIndex(task => task.id === id)

        if (taskIndex === -1) {
            return res.writeHead(404).end('Tarefa nao existe')
        }

        tasks.splice(taskIndex, 1)

        return res.writeHead(200).end('Tarefa deletada')
    }

    return res.writeHead(404).end('Rota nao encontrada')
}
