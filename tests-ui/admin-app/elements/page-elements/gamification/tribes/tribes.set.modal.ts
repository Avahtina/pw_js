import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';

export class TribesSetModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }
}
