import jwt, { SignOptions } from 'jsonwebtoken';
import { UserJwtPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const generateToken = (userId: string, email: string): string => {
  const payload = { userId, email };
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as any };

  return jwt.sign(payload, JWT_SECRET as jwt.Secret, options);
};

export const verifyToken = (token: string): UserJwtPayload => {
  return jwt.verify(token, JWT_SECRET as jwt.Secret) as UserJwtPayload;
};
