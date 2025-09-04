import bcrypt = require('bcrypt');
import {usersTable} from "../Schema/userSchema.js";
import {db} from "../DataAccess";
import {eq, or} from "drizzle-orm";
import {errorCodes, FastifyInstance} from "fastify";
import { FastifyJWT } from '@fastify/jwt';

class _userService {

    async createUser (username: string,password:string) {

        if (!username || !password) {
            return { status: 400, message: "Kullanıcı adı ve şifre gereklidir." };
        }
        else if (await checkDuplicate(username)) {
            return { status:409, message:"Kullanıcı zaten kayıtlı." }
        }
        else {
            try {
                const hashedPassword =  await hashPassword(password);

                await db.insert(usersTable).values({
                    username: username,
                    password: hashedPassword,
                })
                return { status:201, message:"User created successfully." };
            }
            catch (error) {
                console.error("Kullanıcı oluşturma hatası:", error);
                return { status: 500, message: "Kullanıcı oluşturulurken bir hata oluştu." };
            }
        }
    }

    async login(fastify: FastifyInstance,username:string,password:string) {

        try {
            const user = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1)
            if (user.length === 0)
            {
                return { status: 404, message: "Kullanıcı bulunamadı" };
            }
            const userObject = user[0];

            if (await bcrypt.compare(password, userObject.password))
            {
                const token = fastify.jwt.sign({id :userObject.id, username: userObject.username},{expiresIn: '1h'});
                return {
                    status: 200,
                    message: "Giriş başarılı, yönlendiriliyorsunuz...",
                    token,
                    user: {
                        id: userObject.id,
                        username: userObject.username
                    }
                };
            }
            else {
                return {status:401,message: "Kullanıcı adı veya şifre yanlış"}
            }
        }
        catch (error) {
            console.error("Giriş sırasında hata oluştu:", error);
            return { status: 500, message: "Sunucu tarafında bir hata oluştu." };
        }
    }

}


export const userService = new _userService();


async function hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

async function checkDuplicate(username: string) {
    const isExist = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.username, username)).limit(1);

    return isExist.length > 0;
}