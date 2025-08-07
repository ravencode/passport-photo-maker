import { SignJWT, jwtVerify } from "jose";

const encoder = new TextEncoder();

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export async function createDownloadToken(orderId: string): Promise<string> {
  const secret = encoder.encode(requireEnv("DOWNLOAD_TOKEN_SECRET"));
  const token = await new SignJWT({ sub: orderId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(secret);
  return token;
}

export async function verifyDownloadToken(token: string): Promise<string | null> {
  try {
    const secret = encoder.encode(requireEnv("DOWNLOAD_TOKEN_SECRET"));
    const { payload } = await jwtVerify(token, secret);
    return (payload.sub as string) ?? null;
  } catch {
    return null;
  }
}


