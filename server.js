require('dotenv').config();
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

// Initialize Anthropic client
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY
});

// ===== Helper Functions =====

// Convert base64 data URL to base64 string
function extractBase64(dataUrl) {
    const matches = dataUrl.match(/^data:image\/[a-zA-Z]+;base64,(.+)$/);
    if (matches && matches[1]) {
        return matches[1];
    }
    return dataUrl;
}

// ===== API Routes =====

// Analyze room photo
app.post('/api/analyze-room', async (req, res) => {
    try {
        const { image } = req.body;

        if (!image) {
            return res.status(400).json({ error: 'No image provided' });
        }

        if (!process.env.ANTHROPIC_API_KEY) {
            return res.status(500).json({ error: 'API key not configured' });
        }

        const base64Image = extractBase64(image);

        const message = await anthropic.messages.create({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 1024,
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'image',
                            source: {
                                type: 'base64',
                                media_type: 'image/jpeg',
                                data: base64Image
                            }
                        },
                        {
                            type: 'text',
                            text: `Analyze this room photo for a Christmas tree setup. Describe:
1. Available space and room size
2. Lighting conditions (natural/artificial)
3. Dominant colors and color scheme
4. Existing decorations or furniture style
5. Ceiling height if visible
6. Any style hints (modern, traditional, rustic, etc.)

Keep your response concise (3-4 sentences) and friendly. Focus on what would help someone choose the perfect Christmas tree and decorations for this space.`
                        }
                    ]
                }
            ]
        });

        const analysis = message.content[0].text;

        res.json({ analysis });
    } catch (error) {
        console.error('Error analyzing room:', error);
        res.status(500).json({
            error: 'Failed to analyze room',
            details: error.message
        });
    }
});

// Generate wishlist
app.post('/api/generate-wishlist', async (req, res) => {
    try {
        const {
            name,
            roomPhoto,
            roomAnalysis,
            treeStyle,
            budget,
            categories,
            additionalPhotos
        } = req.body;

        if (!process.env.ANTHROPIC_API_KEY) {
            return res.status(500).json({ error: 'API key not configured' });
        }

        // Build the prompt
        let prompt = `You are a festive Christmas shopping assistant. Generate a personalized Christmas wishlist based on the following information:

**User:** ${name}

**Room Analysis:** ${roomAnalysis}

**Tree Style Preference:** ${treeStyle}

**Budget:** ${budget}

**Selected Categories:** ${categories.join(', ')}

**Additional Context:**`;

        // Prepare message content with images
        const messageContent = [];

        // Add room photo
        if (roomPhoto) {
            messageContent.push({
                type: 'image',
                source: {
                    type: 'base64',
                    media_type: 'image/jpeg',
                    data: extractBase64(roomPhoto)
                }
            });
        }

        // Add additional photos
        if (additionalPhotos && additionalPhotos.length > 0) {
            additionalPhotos.slice(0, 3).forEach(photo => {
                messageContent.push({
                    type: 'image',
                    source: {
                        type: 'base64',
                        media_type: 'image/jpeg',
                        data: extractBase64(photo)
                    }
                });
            });
        }

        // Add the text prompt
        messageContent.push({
            type: 'text',
            text: `${prompt}

Based on the room photo(s) and the user's preferences, generate a Christmas wishlist with 5-8 items per selected category.

For each item, provide:
- name: Item name
- category: One of [${categories.join(', ')}]
- description: Brief description (1-2 sentences)
- price: Estimated price range that fits the budget
- matchReason: How it matches the room style and user preferences (1 sentence)

Format your response as a valid JSON array of objects. Example:
[
  {
    "name": "Warm White LED String Lights",
    "category": "lights",
    "description": "200 LED warm white fairy lights with 8 different modes and timer function.",
    "price": "$25-35",
    "matchReason": "These warm lights will complement the cozy, neutral tones visible in your room."
  }
]

Make sure items are:
- Appropriate for the ${treeStyle} style
- Within the ${budget} budget
- Match the room's color scheme and style
- Practical and available
- Diverse within each category

Return ONLY the JSON array, no additional text.`
        });

        const message = await anthropic.messages.create({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 4096,
            messages: [
                {
                    role: 'user',
                    content: messageContent
                }
            ]
        });

        let responseText = message.content[0].text;

        // Extract JSON from response
        // Remove markdown code blocks if present
        responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '');

        const wishlist = JSON.parse(responseText);

        res.json({ wishlist });
    } catch (error) {
        console.error('Error generating wishlist:', error);
        res.status(500).json({
            error: 'Failed to generate wishlist',
            details: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        hasApiKey: !!process.env.ANTHROPIC_API_KEY
    });
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
🎄 Christmas Wishlist Builder Server Running! 🎄
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Server: http://localhost:${PORT}
API Key: ${process.env.ANTHROPIC_API_KEY ? '✓ Configured' : '✗ Missing'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);

    if (!process.env.ANTHROPIC_API_KEY) {
        console.warn(`
⚠️  WARNING: No API key found!
Please create a .env file with your Anthropic API key:
ANTHROPIC_API_KEY=your_api_key_here
        `);
    }
});
