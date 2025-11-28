import process from 'process';

export default class ENV {
  static get AUTH_URL(): string {
    return process.env.AUTH_URL || '';
  }

  static get PLATFORM_URL(): string {
    return process.env.PLATFORM_URL || '';
  }

  static get PLATFORM_PRODUCT_ID(): string {
    return process.env.PLATFORM_PRODUCT_ID || '';
  }

  static get PLATFORM_ORG_UNIT_ID(): string {
    return process.env.PLATFORM_ORG_UNIT_ID || '';
  }
}
