import express from 'express';
import cors from 'cors';
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from '@as-integrations/express5';

async function init() {
  const app = express();
  const PORT = Number(process.env.PORT) || 8000;

  const gqlServer = new ApolloServer({
    typeDefs: `
      type Query {
        hello: String
        say(name: String!): String
      }
    `,
    //Schema
    resolvers: {
      Query: {
        hello: () => "Hey there , I am a graphql server",
        say: (_, { name }: { name: string }) => `Hey ${name}, How are you ?`,
      },
    }, // <-- Ensure this comma and closing bracket are correct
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
