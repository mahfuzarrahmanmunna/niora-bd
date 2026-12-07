// // src/lib/dbConnect.js
// import { MongoClient, ServerApiVersion } from 'mongodb';

// let cachedDb = null;
// let connectionPromise = null;

// const uri = process.env.MONGODB_URI;
// const dbName = process.env.DB_NAME;

// if (!uri || !dbName) {
//     throw new Error("Please define MONGODB_URI and DB_NAME in your .env.local file");
// }

// const client = new MongoClient(uri, {
//     serverApi: {
//         version: ServerApiVersion.v1,
//         strict: true,
//         deprecationErrors: true,
//     },
// });

// export async function dbConnect(collectionName) {
//     if (!cachedDb) {
//         if (!connectionPromise) {
//             connectionPromise = client.connect()
//                 .then((connectedClient) => {
//                     cachedDb = connectedClient.db(dbName);
//                     return cachedDb;
//                 })
//                 .catch((error) => {
//                     connectionPromise = null;
//                     throw error;
//                 });
//         }

//         await connectionPromise;
//     }

//     return cachedDb.collection(collectionName);
// }



// src/lib/dbConnect.js

import { MongoClient, ServerApiVersion } from "mongodb";

// Reuse MongoDB connection across Next.js hot reloads
const globalForMongo = globalThis;

if (!globalForMongo.mongo) {
  globalForMongo.mongo = {
    client: null,
    promise: null,
    db: null,
  };
}

const cached = globalForMongo.mongo;

export async function dbConnect(collectionName) {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME;

  if (!uri || !dbName) {
    throw new Error(
      "Please define MONGODB_URI and DB_NAME in your .env.local file"
    );
  }

  if (!cached.client) {
    cached.client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 60000,
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
  }

  if (!cached.db) {
    if (!cached.promise) {
      cached.promise = cached.client
        .connect()
        .then((client) => {
          cached.db = client.db(dbName);
          return cached.db;
        })
        .catch((error) => {
          cached.promise = null;
          throw error;
        });
    }

    await cached.promise;
  }

  return cached.db.collection(collectionName);
}
