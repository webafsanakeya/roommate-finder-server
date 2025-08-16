const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.send("Roommate Finder server is running 🚀");
});

// MongoDB connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.3g5ecwq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("roommateDB");
    const roomMatesCollection = db.collection("roomMates");
    const userCollection = db.collection("users");

    // --------------------
    // Roommates API
    // --------------------

    // ✅ GET all roommates (optionally filter by userEmail)
    app.get("/roomMates", async (req, res) => {
      try {
        const { userEmail } = req.query;
        const query = userEmail ? { userEmail } : {};
        const result = await roomMatesCollection.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching roommates:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // ✅ GET single roommate by ID
    app.get("/roomMates/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await roomMatesCollection.findOne({
          _id: new ObjectId(id),
        });
        res.send(result);
      } catch (error) {
        console.error("Error fetching roommate by ID:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // ✅ POST new roommate
    app.post("/roomMates", async (req, res) => {
      try {
        const newRoomMate = req.body;
        const result = await roomMatesCollection.insertOne(newRoomMate);
        res.send(result);
      } catch (error) {
        console.error("Error adding roommate:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // ✅ UPDATE roommate (PUT)
    app.put("/roomMates/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updatedRoomMate = req.body;
        const result = await roomMatesCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedRoomMate },
          { upsert: true }
        );
        res.send(result);
      } catch (error) {
        console.error("Error updating roommate:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // ✅ PATCH likeCount (increment by 1)
    app.patch("/roomMates/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await roomMatesCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { likeCount: 1 } }
        );
        res.send(result);
      } catch (error) {
        console.error("Error updating like count:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // ✅ DELETE roommate
    app.delete("/roomMates/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await roomMatesCollection.deleteOne({
          _id: new ObjectId(id),
        });
        res.send(result);
      } catch (error) {
        console.error("Error deleting roommate:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // --------------------
    // Users API
    // --------------------

    app.get("/users", async (req, res) => {
      try {
        const result = await userCollection.find().toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    app.post("/users", async (req, res) => {
      try {
        const userProfile = req.body;
        const result = await userCollection.insertOne(userProfile);
        res.send(result);
      } catch (error) {
        console.error("Error adding user:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    app.patch("/users", async (req, res) => {
  try {
    const { email, name, photo, lastSignInTime } = req.body;

    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const updateDoc = {
      $set: {
        name,
        photo,
        lastSignInTime,
      },
    };

    const result = await userCollection.updateOne(
      { email },
      updateDoc,
      { upsert: true } // ✅ create user if not exists
    );

    res.send(result);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

    app.delete("/users/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await userCollection.deleteOne({
          _id: new ObjectId(id),
        });
        res.send(result);
      } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });
  } finally {
    // Don’t close client, keep it alive for server
  }
}
run().catch(console.dir);

// Start server
app.listen(port, () => {
  console.log(`✅ Roommate Finder server is running on port ${port}`);
});
