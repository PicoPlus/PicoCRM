import { createHmac, timingSafeEqual } from 'node:crypto';
import { IncomingMessage } from 'node:http';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';

interface JwtPayload {
  sub: string;
  tenantId: string;
  roles: string[];
  iss: string;
  exp: number;
}

const toBase64Url = (value: string): string => Buffer.from(value).toString('base64url');

export class JwtAuth {
  constructor(private readonly issuer: string, private readonly secret: string) {}

  sign(payload: Omit<JwtPayload, 'iss'>): string {
    const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = toBase64Url(JSON.stringify({ ...payload, iss: this.issuer }));
    const signature = this.signPart(`${header}.${body}`);
    return `${header}.${body}.${signature}`;
  }

  parseContext(req: IncomingMessage): TenantContext {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new Error('Missing Bearer token');
    }

    const token = authHeader.replace('Bearer ', '');
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) {
      throw new Error('Invalid JWT format');
    }

    const expected = this.signPart(`${header}.${body}`);
    if (signature.length !== expected.length) {
      throw new Error('JWT signature mismatch');
    }

    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      throw new Error('JWT signature mismatch');
    }

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as JwtPayload;
    if (payload.iss !== this.issuer) {
      throw new Error('Unexpected token issuer');
    }
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      throw new Error('Token expired');
    }

    return { tenantId: payload.tenantId, userId: payload.sub, roles: payload.roles };
  }

  private signPart(value: string): string {
    return createHmac('sha256', this.secret).update(value).digest('base64url');
  }
}
