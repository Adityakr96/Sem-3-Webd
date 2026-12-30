require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected Successfully");
    const db = mongoose.connection.db;

    const collections = await db.listCollections({ name: 'students' }).toArray();
    if (collections.length === 0) {
      await db.createCollection('students');
      console.log("Students collection created successfully");
    } else {
      console.log("Students collection already exists");
    }

    console.log("Database Name:", db.databaseName);
    console.log("Collection Name: students");
    await mongoose.disconnect();
  })
  .catch(err => console.log("Connection Error:", err.message));