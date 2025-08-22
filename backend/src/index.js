import express from "express";
import cors from "cors";
import * as RecipeAPI from "./recipe-api";
const app = express();
const PORT = 5000;
// Middlewares
app.use(express.json());
app.use(cors());
// Search route
app.get("/api/recipes/search", async (req, res) => {
    const searchTerm = req.query.searchTerm;
    const page = parseInt(req.query.page) || 1;
    const results = await RecipeAPI.searchRecipes(searchTerm, page);
    return res.json(results);
});
// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
