import express from "express";
import projectRoutes from "./routes/project.routes";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(projectRoutes);

console.log("hello server");

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
