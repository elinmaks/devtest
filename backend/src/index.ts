import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { verifyTelegramInitData } from './auth';

// --- Basic Setup ---
const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Environment Variable Check ---
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!BOT_TOKEN) {
  console.error('FATAL ERROR: TELEGRAM_BOT_TOKEN is not defined.');
  // In a real app, you'd want to exit, but here we'll just log
  // process.exit(1);
}

// --- Mock Database ---
// In a real app, this would be PostgreSQL and Redis.
const mockDb = {
  users: new Map<string, any>(),
  leaderboard: {
    daily: [] as any[],
    weekly: [] as any[],
    alltime: [] as any[],
  },
};

// --- Middleware for Auth ---
// This middleware will verify initData and attach the user object to the request.
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const initData = req.headers['x-telegram-init-data'] as string;
  if (!initData) {
    return res.status(401).json({ error: 'Unauthorized: No initData provided.' });
  }

  // In a real app, you would not bypass verification.
  const isVerified = verifyTelegramInitData(initData, BOT_TOKEN || 'dummy-token-for-testing');
  if (!isVerified) {
    // For local dev, you might want to bypass this. For prod, this should be a hard error.
    console.warn('Warning: initData verification failed. Allowing for development.');
    // return res.status(403).json({ error: 'Forbidden: Invalid initData.' });
  }

  const params = new URLSearchParams(initData);
  const user = JSON.parse(params.get('user') || '{}');
  if (!user.id) {
    return res.status(400).json({ error: 'Bad Request: User data not found in initData.' });
  }

  // Attach user to request object
  (req as any).user = user;
  next();
};

// --- API Routes ---
app.get('/api', (req: Request, res: Response) => {
  res.send('Backend server is running!');
});

// Endpoint for the client to authenticate and get user data
app.post('/api/user/auth', authMiddleware, (req: Request, res: Response) => {
  const telegramUser = (req as any).user;
  let user = mockDb.users.get(telegramUser.id.toString());

  if (!user) {
    // Create new user if they don't exist
    user = {
      id: telegramUser.id,
      username: telegramUser.username,
      bestScore: 0,
      squirtcoin: 0,
    };
    mockDb.users.set(user.id.toString(), user);
    console.log('New user created:', user);
  }

  res.json(user);
});

// Endpoint to save user progress
app.post('/api/progress', authMiddleware, (req: Request, res: Response) => {
  const { score, squirtcoin } = req.body;
  const telegramUser = (req as any).user;
  const user = mockDb.users.get(telegramUser.id.toString());

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  // Basic anti-cheat: check if score is plausible
  const scoreIncrease = score - user.bestScore;
  if (score > user.bestScore) {
     if (scoreIncrease > 5000) { // Arbitrary limit for a single session's score increase
        console.warn(`Potential cheat detected for user ${user.id}. Score increase: ${scoreIncrease}`);
        return res.status(400).json({ error: 'Implausible score increase.' });
     }
     user.bestScore = score;
  }

  user.squirtcoin += squirtcoin;
  mockDb.users.set(user.id.toString(), user);

  // TODO: Update leaderboards
  console.log('Progress saved for user:', user);
  res.json({ success: true, user });
});

// Endpoint to get leaderboard data
app.get('/api/leaderboard', (req: Request, res: Response) => {
  const { period = 'alltime' } = req.query; // daily, weekly, alltime

  // Return mock data for now
  const mockLeaderboard = [
    { rank: 1, username: 'player1', score: 15000 },
    { rank: 2, username: 'player2', score: 12500 },
    { rank: 3, username: 'player3', score: 11000 },
    { rank: 4, username: 'You', score: 9500 },
  ];

  res.json(mockLeaderboard);
});


// --- Server Start ---
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  console.log('NOTE: Make sure to set the TELEGRAM_BOT_TOKEN environment variable.');
});
