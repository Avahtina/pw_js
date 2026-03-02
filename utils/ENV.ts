import process from 'process';

export default class ENV {
  static get AUTH_URL(): string {
    return process.env.AUTH_URL || '';
  }

  static get PLATFORM_URL(): string {
    return process.env.PLATFORM_URL || '';
  }

  static get PLATFORM_ORG_UNIT_ID(): string {
    return process.env.PLATFORM_ORG_UNIT_ID || '';
  }

  /**
   * PLATFORM_PRODUCT_ID задается статично (методика аналогична фронтовой)
   * https://gitlab.sdp.21-school.ru/S21_MAIN/s21-application/-/blob/master/src/App/ApolloClient/links/context.ts?ref_type=heads#L12
   */
  static get PLATFORM_PRODUCT_ID(): string {
    return process.env.PLATFORM_PRODUCT_ID || '96098f4b-5708-4c42-a62c-6893419169b3';
  }
}
