export interface JwtPayload {
  sub: number | string; // userId - JWT standard uses string | number
  email: string;
  iat?: number;
  exp?: number;
}

export interface CurrentUserPayload {
  userId: number;
  email: string;
}
