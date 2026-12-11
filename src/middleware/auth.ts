import type { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { findAndBindMemberByAuth } from '../db/portal.ts';
import type { MemberRole, SipTier } from '../lib/sip-catalog.ts';

export interface AuthenticatedMember {
  id: number;
  uid: string | null;
  email: string;
  fullName: string;
  companyName: string;
  documentId: string;
  phone: string;
  role: MemberRole;
  sipTier: SipTier;
}

declare global {
  namespace Express {
    interface Request {
      firebaseUser?: {
        uid: string;
        email: string;
        name?: string;
      };
      member?: AuthenticatedMember;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const customTokenHeader = req.headers['x-firebase-auth'];
  const authHeader = req.headers.authorization;

  let token = '';
  if (typeof customTokenHeader === 'string' && customTokenHeader.trim()) {
    token = customTokenHeader.trim();
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice('Bearer '.length).trim();
  }

  if (!token) {
    res.status(401).json({
      error: 'unauthorized',
      message: 'Debes iniciar sesión para acceder al Portal SIP.',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    let resolvedEmail =
      typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
    let resolvedName =
      typeof decoded.name === 'string' ? decoded.name : undefined;

    if (!resolvedEmail) {
      try {
        const userRecord = await adminAuth.getUser(decoded.uid);
        const providerEmail = userRecord.providerData?.find(
          (provider) => typeof provider.email === 'string' && provider.email.trim()
        )?.email;
        resolvedEmail = (userRecord.email || providerEmail || '')
          .trim()
          .toLowerCase();
        if (!resolvedName && userRecord.displayName) {
          resolvedName = userRecord.displayName;
        }
      } catch (lookupErr) {
        console.error('Fallback adminAuth.getUser lookup failed:', lookupErr);
      }
    }

    if (!resolvedEmail) {
      res.status(403).json({
        error: 'missing_email',
        message: 'La cuenta verificada no incluye un correo electrónico válido.',
      });
      return;
    }

    req.firebaseUser = {
      uid: decoded.uid,
      email: resolvedEmail,
      name: resolvedName,
    };

    const member = await findAndBindMemberByAuth({
      uid: decoded.uid,
      email: resolvedEmail,
      displayName: resolvedName,
    });

    if (!member) {
      res.status(403).json({
        error: 'unregistered_member',
        email: resolvedEmail,
        message:
          'Este correo aún no tiene una cuenta asignada en PRISMA. Las cuentas se habilitan directamente al iniciar tu vinculación SIP.',
      });
      return;
    }

    req.member = {
      id: member.id,
      uid: member.uid,
      email: member.email,
      fullName: member.fullName,
      companyName: member.companyName,
      documentId: member.documentId,
      phone: member.phone,
      role: member.role as MemberRole,
      sipTier: member.sipTier as SipTier,
    };

    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({
      error: 'invalid_token',
      message: 'Tu sesión expiró o no pudo validarse. Vuelve a iniciar sesión.',
    });
  }
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.member || req.member.role !== 'admin') {
    res.status(403).json({
      error: 'forbidden',
      message: 'Esta sección requiere permisos administrativos de PRISMA.',
    });
    return;
  }
  next();
}
