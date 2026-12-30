const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017";

async function main() {
    const client = new MongoClient(url);

    await client.connect();

    const db = client.db("studentDB");
    const students = db.collection("students");

    await students.insertMany([
        { name: "Nandini", age: 19 },
        { name: "Rahul", age: 21 },
        { name: "Priya", age: 22 },
        { name: "Aman", age: 20 },
        { name: "Riya", age: 23 }
    ]);

    console.log("Students inserted");

    const result = await students.find({
        age: { $gt: 20 }
    }).toArray();

    console.log("Students older than 20:");
    console.log(result);

    await students.updateOne(
        { name: "Nandini" },
        { $set: { age: 20 } }
    );

    console.log("Student updated");

    await students.deleteOne({
        name: "Aman"
    });

    console.log("Student deleted");

    await client.close();
}

main();