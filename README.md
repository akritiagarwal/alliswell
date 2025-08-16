[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

# Alliswell - Mental Wellness Companion

A mobile-first mental wellness application built with Next.js 14, TypeScript, Tailwind CSS, and modern web technologies.

## Features

- **Chat Interface**: AI-powered conversation with emotion detection
- **Journal**: Personal reflection and mood tracking
- **Toolkit**: Curated wellness resources and tools
- **Settings**: Privacy controls and data management
- **Plan**: Goal setting and wellness planning
- **Mobile-First Design**: Optimized for mobile devices with touch-friendly interactions

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase**:
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Create a `.env.local` file based on `env.example`
   - Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor

3. **Set up OpenAI** (for RAG embeddings):
   - Get an OpenAI API key from [platform.openai.com](https://platform.openai.com)
   - Add `OPENAI_API_KEY=your_key` to your `.env.local` file

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to `http://localhost:3000`

6. **Test database connectivity**:
   - Navigate to Settings page
   - Use the Database Test section to verify journal and resource operations

## RAG (Retrieval-Augmented Generation) System

### Setup

1. **Run the embedding script**:
   ```bash
   SUPABASE_URL=your_url SUPABASE_SERVICE_ROLE=your_key OPENAI_API_KEY=your_key npm run embed
   ```

2. **Create the vector search function**:
   - Run the SQL from `supabase/functions.sql` in your Supabase SQL editor
   - This creates the `match_resources` RPC function for vector search

### How it works

1. **Embedding Generation**:
   - Loads 60 curated resources from `data/resources.json`
   - Creates embeddings using OpenAI's text-embedding-3-small model (1536 dimensions)
   - Stores vectors in the `resource_vectors` table

2. **Query Processing**:
   - Truncates queries to 700 characters
   - Caches last 5 query embeddings in memory (5-minute TTL)
   - Creates query embeddings on-demand

3. **Vector Search**:
   - Uses Supabase's pgvector extension for similarity search
   - Supports topic filtering via tags
   - Returns top-k candidates by vector similarity

4. **Re-ranking**:
   - Blends vector similarity (85%) with keyword overlap (15%)
   - Returns top candidate only if blended score ≥ 0.80
   - Creates 160-character snippets for display

### API Usage

```bash
POST /api/rag/query
{
  "query": "anxiety management techniques",
  "topic": "anxiety",
  "k": 5
}
```

Response:
```json
{
  "success": true,
  "data": {
    "query": "anxiety management techniques",
    "topic": "anxiety",
    "method": "vector-search",
    "totalCandidates": 5,
    "candidate": {
      "id": "c01",
      "type": "cbt",
      "title": "4-7-8 Breathing",
      "snippet": "Inhale 4, hold 7, exhale 8. Repeat 4 rounds...",
      "similarity": 0.92,
      "blendedScore": 0.85
    }
  }
}
```

### Resource types included
- 30 inspirational quotes from various traditions
- 28 CBT (Cognitive Behavioral Therapy) techniques  
- 6 guided video resources
- 4 practical articles

## Chat Memory System

### Features

1. **Conversation Persistence**:
   - Store and retrieve chat messages by session
   - Support for user, assistant, and system messages
   - Optional emotion data (Hume) and resource references

2. **Context Management**:
   - Load recent messages with configurable limits (default: 20 turns)
   - Automatic conversation summarization for long chats
   - Keep last 10 messages when summarizing

3. **Smart Summarization**:
   - Triggers when conversation exceeds ~2500 tokens
   - Uses OpenAI GPT-3.5-turbo for intelligent summarization
   - Preserves key context for continued conversations

4. **User Traits Storage**:
   - Store key user facts and preferences (names, goals, preferences)
   - Automatic extraction from conversations using AI
   - Persistent across sessions via `user_traits` table

5. **Episodic Memory**:
   - Vector-based memory for important information
   - Store insights, achievements, and key learnings
   - Semantic retrieval using cosine similarity
   - Top-5 most relevant memories per conversation turn

6. **System Prompt Generation**:
   - Creates contextual system prompts for AI responses
   - Includes conversation summary and recent context
   - Integrates user traits and relevant memories
   - Supports tone presets (warm, calm, coachy)
   - Integrates resource candidates for relevant suggestions
   - Maintains Alliswell's compassionate personality

### Database Schema

The memory system uses two new tables:

```sql
-- User traits for storing key facts and preferences
CREATE TABLE user_traits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  key text NOT NULL,
  value text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, key)
);

-- Memory vectors for storing embeddings of important information
CREATE TABLE memory_vectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  embedding vector(1536) NOT NULL,
  note text NOT NULL,
  created_at timestamptz DEFAULT now()
);
```

### API Endpoints

```bash
# Load recent messages
GET /api/chat/messages?sessionId=123&limit=20

# Append a message
POST /api/chat/messages
{
  "sessionId": "123",
  "role": "user",
  "text": "I'm feeling anxious",
  "hume": "{\"emotion\": \"anxiety\", \"confidence\": 0.9}",
  "resourceId": "c01"
}

# Get conversation context with memory
GET /api/chat/context?sessionId=123&limit=20&tonePreset=warm&resourceTitle=4-7-8 Breathing&resourceSnippet=Inhale 4, hold 7, exhale 8. Repeat 4 rounds.
```

### Usage Example

```typescript
// Load conversation history
const messages = await loadRecentMessages(sessionId, 20)

// Add new message
await appendMessage({
  sessionId,
  role: 'user',
  text: 'I need help with anxiety',
  hume: JSON.stringify({ emotion: 'anxiety', confidence: 0.8 })
})

// Get context for AI response with memory
const context = await getConversationContextWithMemory(sessionId, userId, userMessage, 20)
const systemPrompt = createSystemPrompt(
  context.summary, 
  context.messages, 
  'warm',
  resourceCandidate,
  context.userTraits,
  context.memoryNotes
)

// Store user traits
await storeUserTrait(userId, 'name', 'Alex')
await storeUserTrait(userId, 'goal', 'Improve sleep quality')

// Store memory notes
await storeMemoryNote(userId, 'User struggles with falling asleep before midnight')

// Retrieve relevant memories
const memories = await getRelevantMemoryNotes(userId, 'I can\'t sleep', 5)
```

### Testing

Test the memory system:

```bash
npm run test-memory
```

This will:
1. Create a test user
2. Store sample user traits and memory notes
3. Test memory retrieval with different queries
4. Clean up test data

## Character System

### Overview

The character system provides mood-based avatars and tones that adapt based on user input and Hume emotion detection. Each character has specific traits, baseline tones, and Hume tuning rules.

### Characters

1. **🦁 Coach Leo (Life Advice)**:
   - **Trait**: Straight talk, micro-plans, momentum
   - **Baseline**: coachy
   - **Hume tuning**: High sadness/anxiety → warm, low affect → coachy
   - **Style**: Direct, motivating, concrete

2. **🦉 Mira the Owl (Emotional Reflection)**:
   - **Trait**: Gentle label-and-light-reframe
   - **Baseline**: warm
   - **Hume tuning**: High affect → slow cadence, low affect → invite feeling word
   - **Style**: Soft, validating, reflective

3. **🦊 Ren the Fox (Storytelling)**:
   - **Trait**: 3–5 sentence micro-story → tie-back
   - **Baseline**: calm
   - **Hume tuning**: Med/high affect → keep story short
   - **Style**: Tiny parable with sensory detail

4. **🧩 Kaya the Sphinx (Deep Questions)**:
   - **Trait**: One potent question → short pause → optional angle
   - **Baseline**: calm
   - **Hume tuning**: High anxiety → ground first
   - **Style**: Thoughtful questions without judgment

5. **🕊️ Ash the Crane (Spirituality)**:
   - **Trait**: Stillness, paradox, 60–90s practices
   - **Baseline**: calm → warm if grief shows
   - **Hume tuning**: High sadness → compassionate
   - **Style**: Serene, contemplative

6. **🐦 Zip the Hummingbird (Quick Answers)**:
   - **Trait**: Snappy facts/tools, 1 link max
   - **Baseline**: coachy (light)
   - **Hume tuning**: High affect → supportive line first
   - **Style**: Concise, practical

### Database Schema

```sql
-- Characters table
CREATE TABLE characters (
  id text PRIMARY KEY,
  theme text NOT NULL,
  name text NOT NULL,
  emoji text NOT NULL,
  style_hint text NOT NULL,
  baseline_tone text NOT NULL CHECK (baseline_tone IN ('warm','calm','coachy')),
  created_at timestamptz DEFAULT now()
);

-- Add character_id to sessions
ALTER TABLE sessions ADD COLUMN character_id text REFERENCES characters(id);
```

### API Integration

The character system integrates with the chat completion API:

```bash
POST /api/chat/complete
{
  "sessionId": "123",
  "userText": "I feel anxious about my presentation",
  "hume": {
    "emotion": "anxiety",
    "confidence": 0.8
  }
}
```

Response includes character information:
```json
{
  "character": {
    "id": "mira_owl",
    "name": "Mira the Owl",
    "emoji": "🦉",
    "theme": "reflection",
    "tone": "warm"
  }
}
```

### Testing

Test the character system:

```bash
npm run test-characters
```

This will:
1. Load all characters from database
2. Test character selection logic
3. Test Hume tuning for different emotions
4. Test character context creation

## Chat Completion System

### Features

1. **AI-Powered Responses**:
   - Uses OpenAI GPT-4o-mini for intelligent responses
   - Context-aware with conversation memory
   - Tone-preset support (warm/calm/coachy)
   - Character-based responses with mood adaptation

2. **Memory Integration**:
   - Loads last 20 messages automatically
   - Optional conversation summarization for long chats
   - Maintains conversation context across interactions

3. **RAG Integration**:
   - Automatically queries RAG system for relevant resources
   - Weaves resource suggestions naturally into responses
   - Uses conversation context for better resource matching

4. **Session Management**:
   - Creates and manages chat sessions
   - Supports voice and text modes
   - Tracks conversation state and metadata

### API Endpoints

```bash
# Create a new chat session
POST /api/chat/session
{
  "mode": "text",
  "tonePreset": "warm"
}

# Complete a chat interaction
POST /api/chat/complete
{
  "sessionId": "uuid",
  "userText": "I'm feeling anxious",
  "tonePreset": "warm"
}
```

### Response Format

```json
{
  "success": true,
  "data": {
    "text": "That sounds tough, and it's completely understandable...",
    "candidate": {
      "id": "c01",
      "title": "4-7-8 Breathing",
      "type": "cbt",
      "snippet": "Inhale 4, hold 7, exhale 8. Repeat 4 rounds."
    },
    "sessionId": "uuid",
    "messageCount": 5,
    "hasSummary": false
  }
}
```

### Conversation Flow

1. **User sends message** → Saved to database
2. **Load conversation history** → Last 20 messages
3. **Check for summarization** → If >2500 tokens, summarize
4. **Query RAG system** → Get relevant resources
5. **Build AI prompt** → System prompt + context + resource
6. **Generate response** → OpenAI GPT-4o-mini
7. **Save assistant reply** → Store in database
8. **Return response** → Text + optional resource

## Chat Frontend Integration

### Features

1. **Unified Chat Interface**:
   - Single input box with text and voice options
   - Mic button for voice input (placeholder for future implementation)
   - Send button for text messages
   - Placeholder text: "You can either text or send voice to me"

2. **Real-time Conversation**:
   - Optimistic rendering of user messages
   - Smooth scrolling to bottom on new messages
   - Loading indicators during AI response generation
   - Automatic focus retention on input for continuous conversation

3. **Resource Integration**:
   - Displays exactly one ResourceChip beneath assistant messages when available
   - Clickable resource chips that open external links
   - Dynamic resource data from RAG system

4. **Session Management**:
   - Automatic session creation on page load
   - Session persistence via localStorage
   - Tone preset selection (warm/calm/coachy)

5. **Enhanced UX**:
   - Mobile-first responsive design
   - Smooth animations with Framer Motion
   - Error handling with user-friendly messages
   - Conversation history preservation

### Components

- **`ChatInterface`**: Main conversation container with message display and input
- **`TypeBox`**: Enhanced input component with mic and send buttons
- **`ChatBubble`**: Individual message display with speaker identification
- **`ResourceChip`**: Dynamic resource suggestion display

### User Flow

1. **Page Load** → Session creation/retrieval
2. **User Input** → Text or voice (voice placeholder)
3. **Message Send** → Optimistic user bubble + API call
4. **AI Response** → Assistant bubble + optional resource chip
5. **Auto-scroll** → Smooth scroll to bottom
6. **Focus Retention** → Input remains focused for next turn

## Project Structure

```
alliswell/
├── app/                    # Next.js App Router pages
│   ├── chat/              # Chat interface
│   ├── journal/           # Journal entries
│   ├── toolkit/           # Wellness resources
│   ├── settings/          # App settings
│   ├── plan/              # Goal planning
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── motion.tsx        # Framer Motion wrappers
│   ├── FooterNav.tsx     # Bottom navigation
│   └── ...               # Feature components
├── hooks/                # Custom React hooks
│   └── useLiveAudioChat.ts
├── lib/                  # Utility functions
│   ├── utils.ts          # General utilities
│   ├── tone.ts           # Emotion mapping
│   ├── types.ts          # Database types
│   ├── db.ts             # Database CRUD functions
│   ├── rag.ts            # RAG query and embedding functions
│   ├── systemPrompt.ts   # AI companion system prompts
│   ├── chat/             # Chat functionality
│   │   └── memory.ts     # Conversation memory and context
│   └── supabase/         # Supabase configuration
│       ├── client.ts     # Client-side Supabase
│       └── server.ts     # Server-side Supabase
├── app/                  # Next.js App Router
│   └── actions.ts        # Server actions
├── supabase/             # Database schema
│   ├── schema.sql        # SQL schema
│   └── functions.sql     # RPC functions for vector search
├── data/                 # Static data
│   └── resources.json    # Curated resources for RAG
├── scripts/              # Utility scripts
│   └── embed.ts          # Embedding script for RAG
└── public/               # Static assets
```

## Key Components

### Navigation
- **FooterNav**: Sticky bottom navigation with 5 main sections
- **ScreenCard**: Global card style with rounded corners and soft shadows

### Home Page
- **QuickChips**: Emotion selection chips
- **TalkButton**: Large microphone button for voice input
- **TypeBox**: Text input for typed conversations

### Chat Page
- **LiveMic**: Voice recording interface with states
- **TranscriptList**: Chat message display
- **ChatBubble**: Individual message bubbles with animations
- **EmotionPill**: Current emotion indicator
- **ResourceChip**: Suggested resources
- **ActionBar**: Quick actions and message input

### Motion Components
- **FadeIn**: Fade-in animation wrapper
- **SlideUp**: Slide-up animation wrapper

## Accessibility Features

- Focus-visible rings for keyboard navigation
- Large tap targets (44px minimum)
- Reduced motion support for users with motion sensitivity
- Semantic HTML structure
- ARIA labels and descriptions

## Design System

### Colors
- Calm neutrals with generous spacing
- Accessible color contrast ratios
- Consistent color tokens via CSS variables

### Typography
- Readable type with proper line heights
- Responsive font sizes
- Clear hierarchy

### Spacing
- Generous padding and margins
- Consistent spacing scale
- Mobile-optimized touch targets

## Development

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run embed` - Run RAG embedding script
- `npm run test-memory` - Test memory system functionality
- `npm run test-characters` - Test character system functionality

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting (recommended)

## Demo Path

The app demonstrates a "≤3 clicks" path:
1. Open app → Home page
2. Tap "Talk" button → Navigate to Chat
3. Start conversation → Live chat interface

## Future Enhancements

- Real AI integration for chat responses
- Voice recognition and synthesis
- Calendar integration
- Data persistence
- User authentication
- Push notifications
- Offline support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details 