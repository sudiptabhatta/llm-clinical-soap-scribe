import express from "express";
import cors from "cors";
import dotenv from "dotenv"; 
import mongodb from "./api/db/connection.js";
import users from "./api/routes/user.js";
import soapnotes from "./api/routes/soap.js";
import analytics from "./api/routes/analytics.js";

dotenv.config(); // loads env variables from .env file into process.env so I can access in my code.

// Initialize the Express app
const app = express();

const PORT = 8080;

// Enable Cross-Origin Resource Sharing (CORS) so frontend can talk to backend.
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Middleware to parse incoming JSON request bodies. This allows you to access JSON data sent in POST/PUT requests via `req.body`
app.use(express.json());

// Routes
app.use("/api/user/auth", users);
app.use("/api/soap", soapnotes);
app.use("/api/analytics", analytics);

app.listen(PORT, async () => {
  // simulate connectioning to a database before starting the server
  await mongodb.connect();

  // log the server's URL and port to the console
  console.log(`Server in running on http://localhost:${PORT}`);
});

 