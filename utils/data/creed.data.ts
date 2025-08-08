export class CreedsData {
  // ToDO изменить по готовности задачи:
  static get SUPER_ADMIN(): { username: string; password: string } {
    return {
      username: 'admin@mail.test',
      password: 'some1LongPassThatFits@',
    };
  }

  static get defaultBffUserPassword(): string {
    return 'P@ssWord!=00';
  }

  static get verifyActionCode(): string {
    return '000000';
  }

  static get defaultActivationUserPassword(): string {
    return 'some1LongPassThatFits@';
  }
}
