// import { MongoClient, Db } from "mongodb";
// import dotenv from "dotenv";
// dotenv.config();

// const uri = process.env.MONGO_URI;
// const dbName = "movieDb";

// let client: MongoClient | null = null;
// let db: Db | null = null;

// export async function getDb(): Promise<Db> {
//   if (!client) {
//     client = new MongoClient(uri!);
//     await client.connect(); 
//   }

//   if (!db) {
//     db = client.db(dbName);
//   }

//   return db;
// }

import { Collection, Db, MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('MongoDB URI is not defined in environment variables');
}

let client: MongoClient;
let db: Db

export async function connectToDatabase() {
    if (!client) {
        client = new MongoClient(uri as string);
        await client.connect();
        db = client.db("movieDb");
    }
    return { db, client };
}

// export async function getCollection(): Promise<Collection> {
//   if (!db) {
//     const { db: database } = await connectToDatabase();
//     return database.collection('movies');
//   }
//   return db.collection('');
// }
