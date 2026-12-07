require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const orderSchema = new mongoose.Schema({
  customer: { name: String, phone: String, email: String, address: String },
  items: [{ id: Number, name: String, price: Number, quantity: Number }],
  total: Number,
  status: { type: String, default: "Received" }
}, { timestamps: true });

const bookingSchema = new mongoose.Schema({
  name: String, phone: String, email: String,
  date: String, time: String, guests: Number, notes: String
}, { timestamps: true });

const contactSchema = new mongoose.Schema({
  name: String, email: String, subject: String, message: String
}, { timestamps: true });

let Order, Booking, Contact;
let memoryStore = { orders: [], bookings: [], contacts: [] };
let dbConnected = false;

function makeModel(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is not set. Running with temporary in-memory storage.");
    return;
  }
  try {
    await mongoose.connect(uri);
    dbConnected = true;
    Order = makeModel("Order", orderSchema);
    Booking = makeModel("Booking", bookingSchema);
    Contact = makeModel("Contact", contactSchema);
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("MongoDB connection failed. Using temporary in-memory storage:", err.message);
  }
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: dbConnected ? "connected" : "memory mode" });
});

app.post("/api/orders", async (req, res) => {
  try {
    const { customer, items } = req.body;
    if (!customer?.name || !customer?.phone || !customer?.address || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Please provide your name, phone, address and at least one cart item." });
    }
    const cleanItems = items.map(i => ({
      id: Number(i.id), name: String(i.name), price: Number(i.price), quantity: Number(i.quantity)
    }));
    if (cleanItems.some(i => !Number.isFinite(i.price) || i.price < 0 || !Number.isInteger(i.quantity) || i.quantity < 1)) {
      return res.status(400).json({ message: "Invalid cart item." });
    }
    const total = cleanItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const data = { customer, items: cleanItems, total };
    let saved;
    if (dbConnected) saved = await Order.create(data);
    else {
      saved = { ...data, _id: `TB${Date.now()}`, status: "Received", createdAt: new Date() };
      memoryStore.orders.push(saved);
    }
    res.status(201).json({ message: "Your order has been placed successfully!", orderId: saved._id, total });
  } catch (err) {
    res.status(500).json({ message: "Could not place order. Please try again." });
  }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const { name, phone, date, time, guests, email = "", notes = "" } = req.body;
    if (!name || !phone || !date || !time || !guests) {
      return res.status(400).json({ message: "Please complete all required booking fields." });
    }
    const data = { name, phone, email, date, time, guests: Number(guests), notes };
    let saved;
    if (dbConnected) saved = await Booking.create(data);
    else {
      saved = { ...data, _id: `TBK${Date.now()}`, createdAt: new Date() };
      memoryStore.bookings.push(saved);
    }
    res.status(201).json({ message: "Table request received! We will contact you to confirm.", bookingId: saved._id });
  } catch (err) {
    res.status(500).json({ message: "Could not submit booking. Please try again." });
  }
});

app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Please enter your name, email and message." });
    }
    const data = { name, email, subject: subject || "Website enquiry", message };
    if (dbConnected) await Contact.create(data);
    else memoryStore.contacts.push({ ...data, _id: `TBC${Date.now()}`, createdAt: new Date() });
    res.status(201).json({ message: "Thanks for contacting tastybites. Your message has been received!" });
  } catch (err) {
    res.status(500).json({ message: "Could not send your message. Please try again." });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

connectDatabase().finally(() => {
  app.listen(PORT, () => console.log(`tastybites is running at http://localhost:${PORT}`));
});
