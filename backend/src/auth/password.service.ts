import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';

@Injectable()
export class PasswordService {
  private dummyHash?: Promise<string>;

  hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  verify(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }

  /** Spends the same time as a real check, so response timing does not reveal which emails exist. */
  async verifyDummy(password: string): Promise<void> {
    this.dummyHash ??= this.hash('mechos-timing-equaliser');
    await this.verify(await this.dummyHash, password);
  }
}
