import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const dropStaleIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB...");

    const collections = await mongoose.connection.db.listCollections().toArray();

    // Drop username_1 from users
    const userExists = collections.find((c) => c.name === "users");
    if (userExists) {
      const collection = mongoose.connection.db.collection("users");
      const indexes = await collection.indexes();
      if (indexes.find((index) => index.name === "username_1")) {
        await collection.dropIndex("username_1");
        console.log("Successfully dropped 'username_1' from users.");
      }
    }

    // Drop title_1 from posts
    const postExists = collections.find((c) => c.name === "posts");
    if (postExists) {
      const collection = mongoose.connection.db.collection("posts");
      const indexes = await collection.indexes();
      if (indexes.find((index) => index.name === "title_1")) {
        await collection.dropIndex("title_1");
        console.log("Successfully dropped 'title_1' from posts.");
      } else {
        console.log("No 'title_1' index found on posts collection.");
      }
    }

    mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  } catch (err) {
    console.error("Error dropping index:", err.message);
    process.exit(1);
  }
};

dropStaleIndexes();
