import fastify from 'fastify'
import {userRoutes} from "./Routes/userRoutes";
import jwt from '@fastify/jwt';
import cors from '@fastify/cors'

const server = fastify()

server.register(cors, {
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],

});
server.register(jwt, {
    secret: 'supersecretkey',
});
server.register(userRoutes)



server.get('/ping', async (request, reply) => {
    return 'pong\n'
})




server.listen({ port: 8080 }, (err, address) => {
    if (err) {
        console.error(err)
        process.exit(1)
    }
    console.log(`Server listening at ${address}`)
})