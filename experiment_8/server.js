
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
.then(async () => {

    console.log("MongoDB Connected Successfully");

    const db = mongoose.connection.db;
    const students = db.collection('students');

    // 1. Insert 5 student records
    await students.insertMany([
        { name: "Aditya", age: 19, course: "CSE" },
        { name: "Riya", age: 22, course: "IT" },
        { name: "Rahul", age: 21, course: "CSE" },
        { name: "Priya", age: 20, course: "DS" },
        { name: "Aman", age: 23, course: "IT" }
    ]);

    console.log("5 Student records inserted successfully");

    // 2. Find students older than 20
    const result = await students.find({
        age: { $gt: 20 }
    }).toArray();

    console.log("Students older than 20:");
    console.log(result);

    // 3. Update student age using $set
    await students.updateOne(
        { name: "Rahul" },
        { $set: { age: 22 } }
    );

    console.log("Student age updated successfully");

    // 4. Delete one student
    await students.deleteOne({ name: "Riya" });

    console.log("Student deleted successfully");

    // Display final records
    const finalStudents = await students.find().toArray();

    console.log("Final Student Records:");
    console.log(finalStudents);

    await mongoose.disconnect();

})
.catch(err => {
    console.log("Error:", err);
});
