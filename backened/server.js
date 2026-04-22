require("dotenv").config({ path: require('path').resolve(__dirname, '../.env') });
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// 1. Middlewares
app.use(cors());
app.use(express.json());

// 2. MongoDB Connection String (Sahi format mein)
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI)
    .then(() => console.log("MongoDB Connected ✅"))
    .catch(err => console.log("Database Connection Error: ", err));

// 3. Product Schema & Model
const productSchema = new mongoose.Schema({
    name: String,
    quantity: Number,
    price: Number,
    category: String
});

const Product = mongoose.model("Product", productSchema);

// 4. Routes (Ab /products kaam karega)

// Home Route
app.get("/", (req, res) => {
    res.send("Server Running 🚀 - Backend is Healthy!");
});

// GET: All Products
app.get("/products", async (req, res) => {
    try {
        const data = await Product.find();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Data fetch nahi ho paya" });
    }
});

// POST: Add New Product
app.post("/add-product", async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: "Product save nahi hua" });
    }
});

// PUT: Update Product
app.put("/edit-product/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const updatedProduct = await Product.findByIdAndUpdate(id, req.body, { new: true });
        res.json(updatedProduct);
    } catch (err) {
        res.status(500).json({ error: "Product update nahi hua" });
    }
});

// DELETE: Delete Product
app.delete("/delete-product/:id", async (req, res) => {
    try {
        const { id } = req.params;
        await Product.findByIdAndDelete(id);
        res.json({ message: "Product deleted" });
    } catch (err) {
        res.status(500).json({ error: "Product delete nahi hua" });
    }
});

// 5. Server Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});