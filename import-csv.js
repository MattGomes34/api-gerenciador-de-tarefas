import { parse } from 'csv-parse'
import fs from 'node:fs'

const parser = fs
    .createReadStream('./tasks.csv')
    .pipe(parse({
        columns: true,
        skip_empty_lines: true,
        trim: true
    }))

for await (const record of parser) {
    const response = await fetch('http://localhost:3333/tasks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title: record.title,
            description: record.description
        })
    })

    const data = await response.json()

    console.log(data)
}