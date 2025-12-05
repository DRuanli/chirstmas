# 🎄 Christmas Tree Wishlist Builder

An interactive web application that helps you create a personalized Christmas wishlist using AI-powered image analysis and your camera. Built with vanilla JavaScript, Express.js, and the Anthropic Claude API.

![Christmas Wishlist Builder](https://img.shields.io/badge/Status-Ready-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- **📸 Camera Integration**: Capture photos of your room and inspiration items directly from your device
- **🤖 AI-Powered Analysis**: Uses Claude AI to analyze your space and provide personalized recommendations
- **🎨 Style Customization**: Choose from multiple tree styles (Traditional, Minimalist, Nordic, Luxury, Fantasy, Colorful)
- **💰 Budget-Aware**: Get recommendations that match your budget range
- **🎁 Multiple Categories**: Select from decorations, lights, ornaments, gifts, tech, books, fashion, experiences, and handmade items
- **🌟 Interactive UI**: Beautiful, festive interface with snow animations and smooth transitions
- **📱 Responsive Design**: Works on desktop, tablet, and mobile devices
- **🖨️ Print-Friendly**: Generate printable wishlists

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- An Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd chirstmas
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   ```
   http://localhost:3000
   ```

## 📖 How It Works

### User Flow

1. **Welcome & Name**: Enter your name to personalize the experience
2. **Room Photo**: Capture a photo of the space where you'll set up your Christmas tree
3. **Space Analysis**: AI analyzes your room's lighting, colors, size, and style
4. **Style Selection**: Choose your preferred Christmas tree style
5. **Budget**: Select your budget range
6. **Categories**: Pick which categories you want in your wishlist
7. **Additional Photos** (Optional): Add more photos of objects/décor you like for style refinement
8. **Wishlist Generation**: Receive a personalized, AI-generated wishlist

### Wishlist Output

Each wishlist includes:
- **Tree Style Summary**: Combined analysis from your preferences and room photos
- **Budget Summary**: Your selected price range
- **Item Categories**: Organized by your selected categories
- **Wishlist Items**: 5-8 items per category with:
  - Item name
  - Description
  - Estimated price range
  - How it matches your style and room

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic structure
- **CSS3**: Custom styling with CSS variables and animations
- **JavaScript (Vanilla)**: Interactive functionality and camera API integration

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web server framework
- **Anthropic SDK**: AI-powered image analysis and content generation
- **dotenv**: Environment variable management
- **cors**: Cross-origin resource sharing
- **multer**: File upload handling

### AI/ML
- **Claude 3.5 Sonnet**: Advanced vision and language model for:
  - Room analysis
  - Style matching
  - Wishlist generation

## 📁 Project Structure

```
chirstmas/
├── public/                  # Frontend files
│   ├── css/
│   │   └── style.css       # Styles and animations
│   ├── js/
│   │   └── app.js          # Client-side logic
│   ├── images/             # Static images
│   └── index.html          # Main HTML file
├── server.js               # Express server and API endpoints
├── package.json            # Dependencies and scripts
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
└── README.md               # Documentation
```

## 🔧 Configuration

### Environment Variables

- `ANTHROPIC_API_KEY`: Your Anthropic API key (required)
- `PORT`: Server port (optional, defaults to 3000)

### Camera Permissions

The app requires camera access to capture photos. Make sure to:
- Grant camera permissions when prompted
- Use HTTPS in production (required by browsers for camera access)
- For local development, localhost works without HTTPS

## 🎨 Customization

### Styles

Edit `public/css/style.css` to customize:
- Color scheme (CSS variables at the top)
- Typography
- Layout and spacing
- Animations

### Tree Styles

Add or modify tree styles in `public/index.html` (Step 4) and update the corresponding logic in `public/js/app.js`.

### Categories

Add or modify categories in `public/index.html` (Step 6) and update the icon mapping in `public/js/app.js`.

## 🚨 Troubleshooting

### Camera Not Working
- Ensure you've granted camera permissions
- Check if your browser supports the MediaDevices API
- On mobile, make sure the site is served over HTTPS (or use localhost)

### API Errors
- Verify your Anthropic API key is correctly set in `.env`
- Check your API key has sufficient credits
- Ensure your internet connection is stable

### Image Analysis Fails
- Check that images are being captured properly
- Verify the base64 encoding is correct
- Ensure images aren't too large (the app limits to 50MB)

### Server Won't Start
- Make sure port 3000 (or your chosen port) isn't already in use
- Verify all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be 18+)

## 📝 API Endpoints

### `POST /api/analyze-room`
Analyzes a room photo and returns space characteristics.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "analysis": "Your room has excellent natural lighting from the large window..."
}
```

### `POST /api/generate-wishlist`
Generates a personalized wishlist based on user preferences and photos.

**Request:**
```json
{
  "name": "John",
  "roomPhoto": "data:image/jpeg;base64,...",
  "roomAnalysis": "...",
  "treeStyle": "minimalist",
  "budget": "100-300",
  "categories": ["decorations", "lights", "ornaments"],
  "additionalPhotos": []
}
```

**Response:**
```json
{
  "wishlist": [
    {
      "name": "Warm White LED String Lights",
      "category": "lights",
      "description": "...",
      "price": "$25-35",
      "matchReason": "..."
    }
  ]
}
```

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "hasApiKey": true
}
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🎅 Credits

Created with ❤️ for the holiday season. Powered by Anthropic's Claude AI.

## 🎁 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Merry Christmas and Happy Holidays! 🎄✨**
