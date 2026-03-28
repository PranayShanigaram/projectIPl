const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve static files for images
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/solo_brawls', express.static(path.join(__dirname, 'solo_brawls')));
app.use('/client-types', express.static(path.join(__dirname, '../client/src/types')));

// Supported image extensions
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg'];

// Helper function to find image file by name (without extension)
const findImageFile = (folder, baseName) => {
  const folderPath = path.join(__dirname, folder);
  if (!fs.existsSync(folderPath)) return null;
  
  const exactPath = path.join(folderPath, baseName);
  if (fs.existsSync(exactPath)) return exactPath;
  
  for (const ext of IMAGE_EXTENSIONS) {
    const filePath = path.join(folderPath, baseName + ext);
    if (fs.existsSync(filePath)) return filePath;
  }
  
  try {
    const files = fs.readdirSync(folderPath);
    const baseNameLower = baseName.toLowerCase();
    for (const file of files) {
      const fileNameWithoutExt = path.parse(file).name.toLowerCase();
      if (fileNameWithoutExt === baseNameLower) {
        return path.join(folderPath, file);
      }
    }
  } catch (e) {}
  
  return null;
};

// 1v1 Brawl images endpoint - returns base names without extensions
app.get("/api/brawl1v1imgs", (req, res) => {
  const brawl1v1Dir = path.join(__dirname, "solo_brawls");
  fs.readdir(brawl1v1Dir, (err, files) => {
    if (err) return res.status(500).json({ error: "Failed to read 1v1 brawl images" });
    const imageNames = files
      .filter(f => !fs.statSync(path.join(brawl1v1Dir, f)).isDirectory())
      .map(file => path.parse(file).name);
    res.json(imageNames);
  });
});

// Serve image by name
app.get('/api/brawlimgs/:name', (req, res) => {
  const baseName = req.params.name;
  const imagePath = findImageFile("solo_brawls", baseName);
  
  if (imagePath) {
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ error: `Image not found: ${baseName}` });
  }
});

// Stats event endpoint
app.post("/api/stats/event", (req, res) => {
  const body = req.body;
  // In production, save these stats to a database
  // For now, just log them
  console.log("📊 Stats Event:", body);
  res.json({ success: true });
});

// Test mode endpoint
app.get('/api/stats/testmode', (req, res) => {
  res.json({ testMode: false });
});

app.listen(PORT, () => {
  console.log(`🎮 IPL Project Server (1v1 Bubble Brawl) running on http://localhost:${PORT}`);
  console.log(`📁 Serving 1v1 images from: ${path.join(__dirname, 'solo_brawls')}`);
  console.log(`📁 API: GET /api/brawl1v1imgs - List all 1v1 bubble images`);
  console.log(`📁 API: GET /api/brawlimgs/:name - Get specific bubble image`);
});
