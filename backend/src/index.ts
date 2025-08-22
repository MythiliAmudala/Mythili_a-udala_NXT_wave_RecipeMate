import express from "express";
import cors from "cors";
import "dotenv/config";
import * as RecipeAPI from "./recipe-api";
import { PrismaClient } from "@prisma/client";

const app = express();
const prismaClient = new PrismaClient();

app.use(express.json());
app.use(cors());

// Search recipes
app.get("/api/recipes/search", async (req, res) => {
  const searchTerm = req.query.searchTerm as string;
  const page = parseInt(req.query.page as string) || 1; // default to 1
  try {
    const results = await RecipeAPI.searchRecipes(searchTerm, page);
    return res.json(results);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong while searching recipes" });
  }
});

// Get recipe summary
app.get("/api/recipes/:recipeId/summary", async (req, res) => {
  const recipeId = req.params.recipeId;
  try {
    const results = await RecipeAPI.getRecipeSummary(recipeId);
    return res.json(results);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong while fetching recipe summary" });
  }
});

// Add favourite recipe
app.post("/api/recipes/favourite", async (req, res) => {
  const recipeId = req.body.recipeId;

  try {
    const favouriteRecipe = await prismaClient.favouriteRecipes.create({
      data: {
        recipeId: Number(recipeId), // convert to number if Prisma schema is Int
      },
    });
    return res.status(201).json(favouriteRecipe);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Oops, something went wrong while adding favourite" });
  }
});

// Get all favourite recipes
app.get("/api/recipes/favourite", async (req, res) => {
  try {
    const recipes = await prismaClient.favouriteRecipes.findMany();
    const recipeIds = recipes.map((recipe) => recipe.recipeId.toString());

    const favourites = await RecipeAPI.getFavouriteRecipesByIDs(recipeIds);
    return res.json(favourites);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Oops, something went wrong while fetching favourites" });
  }
});

// Delete favourite recipe
app.delete("/api/recipes/favourite", async (req, res) => {
  const recipeId = req.query.recipeId as string; // use query parameter
  if (!recipeId) {
    return res.status(400).json({ error: "recipeId is required" });
  }

  try {
    await prismaClient.favouriteRecipes.delete({
      where: {
        recipeId: Number(recipeId), // convert to number if Prisma schema is Int
      },
    });
    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Oops, something went wrong while deleting favourite" });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
