export interface JwtPayload {
  sub: string;
  role: string;
  tokenVersion?: number;
}
