
import http from 'node:http'
import { routes } from './routes.js'

const server = http.createServer(routes)

server.listen(3333)
