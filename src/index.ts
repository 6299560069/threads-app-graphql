import express from 'express';
import cors from 'cors';
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from '@as-integrations/express5';
import { PrismaClient } from '@prisma/client';
import pg from 'pg'; // 1. Import pg
import { PrismaPg } from '@prisma/adapter-pg'; // 2. Import PrismaPg adapter

// 3. Configure the native PostgreSQL connection pool targeting your Docker container
const connectionString = process.env.DATABASE_URL || "postgresql://postgres:threads@localhost:5432/threads?schema=public";
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 4. Instantiate PrismaClient with the modern v7 Driver Adapter layout
const prisma = new PrismaClient({ adapter });

async function init() {
  const app = express();
  const PORT = Number(process.env.PORT) || 8000;

  const gqlServer = new ApolloServer({
    typeDefs: `
      type Query {
        hello: String
        say(name: String!): String
      }
      type Mutation {
        createUser(firstName: String!, lastName: String!, email: String!, password: String!): Boolean
      }
    `,
    resolvers: {
      Query: {
        hello: () => "Hey there , I am a graphql server",
        say: (_, { name }: { name: string }) => `Hey ${name}, How are you ?`,
      },
      Mutation: {
        createUser: async (
          _,
          { firstName, lastName, email, password }: {
            firstName: string;
            lastName: string;
            email: string;
            password: string;
          }
        ) => {
          await prisma.user.create({
            data: {
              email,
              firstName,
              lastName,
              password,
              salt: "random_salt",
              profileImageURL: "", 
            },
          });
          return true;
        },
      }, 
    },
  });

  await gqlServer.start();

  app.get('/', (req, res) => {
    res.json({ message: "Server is up and running" });
  });

  // Explicit Express 5 middleware chain
  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    express.json(),
    (req, res, next) => {
      req.body = req.body || {};
      next();
    },
    expressMiddleware(gqlServer)
  );

  app.listen(PORT, () => console.log(`Server started at PORT:${PORT}`));
}

init();
