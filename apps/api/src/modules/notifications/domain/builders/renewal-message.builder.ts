export class RenewalMessageBuilder {
  private customerName?: string;
  private keySuffix = '';
  private expirationDateStr = '';
  private amountBs = '25';
  private customNote?: string;
  private seed: number = Math.floor(Math.random() * 100);

  withCustomerName(name?: string): this {
    if (name && name.trim().length > 0) {
      this.customerName = name.trim();
    }
    return this;
  }

  withKey(fullKey: string): this {
    if (!fullKey) return this;
    const clean = fullKey.trim();
    this.keySuffix = clean.length > 6 ? clean.slice(-6) : clean;
    return this;
  }

  withExpirationDate(dateStr: string): this {
    this.expirationDateStr = dateStr;
    return this;
  }

  withAmountBs(amount: number | string): this {
    this.amountBs = String(amount);
    return this;
  }

  withCustomNote(note?: string): this {
    if (note && note.trim().length > 0) {
      this.customNote = note.trim();
    }
    return this;
  }

  withSeed(seed: number): this {
    this.seed = seed;
    return this;
  }

  build(): string {
    const greetings = [
      '¡Hola! 👋 Te escribimos de *Multiservices 360*.',
      '¡Hola! Un saludo cordial de parte del equipo de *Multiservices 360* 👋.',
      '¡Qué tal! 👋 Te saludamos desde *Multiservices 360*.',
    ];

    const bodies = [
      `Te recordamos que tu acceso (Slot) de *PGSharp* asociado a la clave terminada en *...${this.keySuffix}* vence mañana (*${this.expirationDateStr}*).`,
      `Te avisamos con anticipación que tu servicio de *PGSharp* (clave terminada en *...${this.keySuffix}*) está programado para vencer el *${this.expirationDateStr}*.`,
      `Te escribimos para informarte que tu slot de *PGSharp* vinculado a la key terminada en *...${this.keySuffix}* vence este *${this.expirationDateStr}*.`,
    ];

    const closings = [
      '¿Deseas que procedamos con la renovación para no perder tu acceso? Quedamos muy atentos.',
      '¿Confirmamos tu renovación para el siguiente ciclo? Avísanos para mantener tu slot activo sin interrupciones.',
      '¿Gustas renovar tu clave para continuar con el servicio activo? Quedamos a tu disposición.',
    ];

    const safeSeed = Math.abs(this.seed);
    const greetingIdx = safeSeed % greetings.length;
    const bodyIdx = (safeSeed + 1) % bodies.length;
    const closingIdx = (safeSeed + 2) % closings.length;

    let greeting = greetings[greetingIdx] ?? greetings[0]!;
    if (this.customerName) {
      greeting = greeting.replace('¡Hola!', `¡Hola ${this.customerName}!`);
      greeting = greeting.replace(
        '¡Qué tal!',
        `¡Qué tal ${this.customerName}!`,
      );
    }

    const selectedBody = bodies[bodyIdx] ?? bodies[0]!;
    const selectedClosing = closings[closingIdx] ?? closings[0]!;

    const lines: string[] = [
      greeting,
      '',
      selectedBody,
      '',
      `💰 *Monto de renovación:* Bs ${this.amountBs}`,
    ];

    if (this.customNote) {
      lines.push('', `📝 *Nota:* ${this.customNote}`);
    }

    lines.push('', selectedClosing);

    return lines.join('\n');
  }
}
