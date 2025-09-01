import process from 'process';

export default class ENV {
  static get DOMAIN(): string {
    return process.env.DOMAIN || 'https://sp13-platform.sdp.21-school.ru';
  }
}
