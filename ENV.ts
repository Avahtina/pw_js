import process from 'process';

export default class ENV {
  static get DOMAIN(): string {
    return process.env.DOMAIN || '';
  }

  static get MTS_LINK_API_KEY(): string {
    return process.env.MTS_LINK_API_KEY || '';
  }

  static get AUTH_APP_URL(): string {
    return process.env.AUTH_APP_URL || '';
  }

  static get ADMIN_APP_URL(): string {
    return process.env.ADMIN_APP_URL || '';
  }

  static get CLIENT_APP_URL(): string {
    return process.env.CLIENT_APP_URL || '';
  }

  static get MANAGER_APP_URL(): string {
    return process.env.MANAGER_APP_URL || '';
  }

  static get PUBLIC_APP_URL(): string {
    return process.env.PUBLIC_APP_URL || '';
  }

  static get BFF_URL(): string {
    return process.env.BFF_URL || '';
  }

  static get TELEPORT_AUTH_PASSWORD(): { LOGIN: string; PASSWORD: string } {
    const { TELEPORT_AUTH_LOGIN, TELEPORT_AUTH_PASSWORD } = process.env;
    return { LOGIN: TELEPORT_AUTH_LOGIN ?? '', PASSWORD: TELEPORT_AUTH_PASSWORD ?? '' };
  }
}
