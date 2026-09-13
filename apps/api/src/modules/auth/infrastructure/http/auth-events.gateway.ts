import {
  ConnectedSocket,
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';

import { JwtTokenService } from '../../domain/services/jwt-token.service';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  namespace: '/realtime',
})
export class AuthEventsGateway implements OnGatewayConnection {
  private readonly logger = new Logger(AuthEventsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly jwtTokenService: JwtTokenService) {}

  async handleConnection(@ConnectedSocket() client: Socket): Promise<void> {
    try {
      const cookieHeader = client.handshake.headers.cookie ?? '';
      const token = parseCookie(cookieHeader, 'access_token');
      if (!token) {
        client.disconnect(true);
        return;
      }
      const payload = await this.jwtTokenService.verifyAccessToken(token);
      await client.join(`user:${payload.sub}`);
      // All authenticated staff hear staff-wide events (e.g. email verified).
      await client.join('staff');
      const clientData = client.data as Record<string, unknown>;
      clientData['userId'] = payload.sub;
    } catch (error) {
      this.logger.warn(`Socket auth failed: ${String(error)}`);
      client.disconnect(true);
    }
  }

  emitEmailVerified(userId: string): void {
    const payload = { userId };
    this.server.to(`user:${userId}`).emit('email.verified', payload);
    this.server.to('staff').emit('staff.email.verified', payload);
  }
}

function parseCookie(header: string, name: string): string | undefined {
  const parts = header.split(';');
  for (const part of parts) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return undefined;
}
