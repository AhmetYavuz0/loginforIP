import {FastifyInstance, FastifyRequest} from "fastify";
import {userService} from "../Services/userService";
import { FastifyJWT } from '@fastify/jwt';

export async function userRoutes (fastify: FastifyInstance) {

    fastify.post('/register', async (//register
        request: FastifyRequest<{
            Body: {
                username:string,
                password:string,
            }
        }>,
        response
    ) => {

        const  result = await userService.createUser(request.body.username,request.body.password);
        return response.status(result.status).send({ message: result.message });
    });

    fastify.post('/login',
        async (
            request: FastifyRequest<{
                Body:{
                    username:string,
                    password:string}
            }>,
            response
        ) => {
            const result = await userService.login(fastify,request.body.username,request.body.password);
            console.log(result.token);
            return response.status(result.status).send(result);
        });


}