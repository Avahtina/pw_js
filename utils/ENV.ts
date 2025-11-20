import process from 'process';

export default class ENV {
  static get AUTH_URL(): string {
    return process.env.AUTH_URL || '';
  }

  static get PLATFORM_URL(): string {
    return process.env.PLATFORM_URL || '';
  }
}
