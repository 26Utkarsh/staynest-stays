import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User.js';

export interface AuthRequest extends Request {
  user?: IUser;
}

const JWT_SECRET = () => process.env.JWT_SECRET || 'staynest_local_dev_jwt_secret_2026';

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET(), { expiresIn: '7d' });
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.staynest_token;
    if (!token) {
      res.status(401).json({ message: 'Please sign in to continue' });
      return;
    }

    const decoded = jwt.verify(token, JWT_SECRET()) as { sub: string };
    const user = await User.findById(decoded.sub).select('-passwordHash');
    if (!user) {
      res.status(401).json({ message: 'Session invalid or user not found' });
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please sign in again' });
  }
}
