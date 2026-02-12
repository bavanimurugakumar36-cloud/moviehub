const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

// Load movies data
let moviesData = [];
try {
  const rawData = fs.readFileSync(path.join(__dirname, 'movies_metadata.json'));
  moviesData = JSON.parse(rawData);
  console.log("❇️ Loaded", moviesData.length, "movies from metadata file");
} catch (error) {
  console.error("❌ Error loading movies data:", error);
}

// A test route to make sure the server is up.
app.get("/api/ping", (request, response) => {
  console.log("❇️ Received GET request to /api/ping");
  response.send("pong!");
});

// Serve demo page
app.get("/demo", (request, response) => {
  console.log("❇️ Received GET request to /demo");
  response.sendFile(path.join(__dirname, "../demo.html"));
});

// API to get all movies (with basic info for list view)
app.get("/api/movies", (request, response) => {
  console.log("❇️ Received GET request to /api/movies");
  
  // Return movies with only the fields needed for list view
  const moviesList = moviesData.map(movie => ({
    id: movie.id,
    title: movie.title,
    tagline: movie.tagline,
    vote_average: movie.vote_average
  }));
  
  response.json({ data: moviesList });
});

// API to get a single movie by ID (with all details)
app.get("/api/movies/:id", (request, response) => {
  const movieId = parseInt(request.params.id);
  console.log("❇️ Received GET request to /api/movies/" + movieId);
  
  const movie = moviesData.find(m => m.id === movieId);
  
  if (!movie) {
    return response.status(404).json({ error: 'Movie not found' });
  }
  
  response.json({ data: movie });
});

// Express port-switching logic
let port;
const nodeEnv = process.env.NODE_ENV || 'development';
console.log("❇️ NODE_ENV is", nodeEnv);
if (nodeEnv === "production") {
  port = process.env.PORT || 3000;
  app.use(express.static(path.join(__dirname, "../build")));
  app.get("*", (request, response) => {
    response.sendFile(path.join(__dirname, "../build", "index.html"));
  });
} else {
  port = 3001;
  console.log("⚠️ Not seeing your changes as you develop?");
  console.log(
    "⚠️ Do you need to set 'start': 'npm run development' in package.json?"
  );
}

// Start the listener!
const listener = app.listen(port, () => {
  console.log("❇️ Express server is running on port", listener.address().port);
});
