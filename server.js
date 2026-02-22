require("dotenv").config();
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Environment variables
const PORT = process.env.PORT || 5000;
const uri = process.env.MONGO_URI;

const client = new MongoClient(uri);

let db;

// Connect to MongoDB Atlas
async function connectDB() {
    try {
        await client.connect();
        console.log("✅ Connected to MongoDB Atlas");
        db = client.db(); // uses DB name from connection string
    } catch (error) {
        console.error("❌ Database connection failed:", error);
        process.exit(1);
    }
}

connectDB();


// =======================
//        ROUTES
// =======================

// ✅ GET All Products
app.get("/products", async (req, res) => {
    try {
        const products = await db.collection("products").find().toArray();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// ✅ POST Create Product
app.post("/products", async (req, res) => {
    try {
        const { name, price, stock } = req.body;

        if (!name || price == null || stock == null) {
            return res.status(400).json({
                message: "name, price and stock are required"
            });
        }

        const newProduct = {
            name,
            price: Number(price),
            stock: Number(stock),
            createdAt: new Date()
        };

        const result = await db.collection("products").insertOne(newProduct);

        res.status(201).json({
            message: "Product created successfully",
            insertedId: result.insertedId
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// ✅ PATCH Update Stock Only
app.patch("/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { stock } = req.body;

        if (stock == null) {
            return res.status(400).json({
                message: "Stock value is required"
            });
        }

        const result = await db.collection("products").updateOne(
            { _id: new ObjectId(id) },
            { $set: { stock: Number(stock) } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Stock updated successfully"
        });

    } catch (error) {
        res.status(500).json({ error: "Invalid ID format" });
    }
});


// ✅ DELETE Product
app.delete("/products/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.collection("products").deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: "Invalid ID format" });
    }
});


// =======================
//      START SERVER
// =======================

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});