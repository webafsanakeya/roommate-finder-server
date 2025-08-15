const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express ();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res)=>{
    res.send('roommate finder server is started to running')
});

console.log(process.env.DB_USER);
console.log(process.env.DB_PASSWORD);


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.3g5ecwq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server (optional starting in v4.7)
        await client.connect();

        const roomMatesCollection = client.db('roommateDB').collection('roomMates');
        const userCollection = client.db('roommateDB').collection('users');

        app.get('/roomMates', async(req, res)=>{
            const cursor = roomMatesCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        });

        app.get('/roomMates/:id', async(req, res)=>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await roomMatesCollection.findOne(query);
            res.send(result);
        });
        
        app.get('/roomMates', async(req, res)=>{
    // Get the userEmail from the query parameters
    const userEmail = req.query.userEmail;
    
    // Create an empty query object
    const query = {};

    // If a userEmail is provided in the query, add it to the query object
    if(userEmail){
        query.userEmail = userEmail;
    }

    // Use the dynamic query object to find the documents
    const cursor = roomMatesCollection.find(query);
    const result = await cursor.toArray();
    res.send(result);
});


        // This is the new PATCH route to handle the "like" action
        app.patch('/roomMates/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const filter = { _id: new ObjectId(id) };
                
                // Use the $inc operator to atomically increment the likeCount field
                const updateDoc = {
                    $inc: { likeCount: 1 }
                };

                const result = await roomMatesCollection.updateOne(filter, updateDoc);
                res.send(result);
            } catch (error) {
                console.error('Error updating like count:', error);
                res.status(500).send({ message: 'Internal Server Error' });
            }
        });

        app.post('/roomMates', async (req, res) =>{
            const newRoomMate = req.body;
            console.log(newRoomMate);
            const result = await roomMatesCollection.insertOne(newRoomMate);
            res.send(result);
        });

        app.put('/roomMates/:id', async(req, res)=>{
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const options = {upsert: true};
            const updatedRoomMate = req.body;
            const updatedDoc = {
                $set: updatedRoomMate
            };
            const result = await roomMatesCollection.updateOne(filter, updatedDoc, options);
            res.send(result);
        });

        app.delete('/roomMates/:id', async(req, res) =>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await roomMatesCollection.deleteOne(query);
            res.send(result);
        });

        // user related APIs
        app.get('/users', async(req, res)=>{
            const result = await userCollection.find().toArray();
            res.send(result);
        });

        app.post('/users', async(req, res)=>{
            const userProfile = req.body;
            console.log(userProfile);
            const result = await userCollection.insertOne(userProfile);
            res.send(result);
        });

        app.patch('/users', async(req, res)=>{
            const {email, lastSignInTime} = req.body;
            const filter = {email: email};
            const updatedDoc ={
                $set:{
                    lastSignInTime: lastSignInTime
                }
            };
            const result = await userCollection.updateOne(filter, updatedDoc);
            res.send(result);
        });

        app.delete('/users/:id', async(req, res)=>{
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await userCollection.deleteOne(query);
            res.send(result); 
        });

        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.listen(port, ()=>{
    console.log(`roommate finder server is running on port ${port}`);
});
