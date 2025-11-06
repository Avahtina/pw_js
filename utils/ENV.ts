import process from 'process';

export default class ENV {
  static get PLATFORM_URL(): string {
    return process.env.PLATFORM_URL || '';
  }
}
