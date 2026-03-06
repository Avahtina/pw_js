import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';

import { Block, Button, Input } from '@ui/base/locators';
import { RewardConfirmationModal } from '@ui/admin-app/elements/page-elements/gamification/awards/modal/reward.confirmation.modal';
import { SelectBadgeDrawer } from '@ui/admin-app/elements/page-elements/gamification/awards/drawer/select-badge.drawer';

export class RewardModal extends ModalElement {
  confirmModal: RewardConfirmationModal;
  selectBadgeDrawer: SelectBadgeDrawer;

  constructor(page: Page) {
    super(page);
    this.confirmModal = new RewardConfirmationModal(page);
    this.selectBadgeDrawer = new SelectBadgeDrawer(page);
  }

  get rewardParticipantsHeaderBlock(): Block {
    return this.headerBlock('Наградить участников');
  }

  get tabListBlock(): Block {
    return new Block(this.modal.getByRole('tablist'), 'Вкладки');
  }

  get tabTribePointsButton(): Button {
    return new Button(this.tabListBlock.getLocator.locator('button:has-text("Tribe points")'), 'Вкладка «Tribe points»');
  }

  get tabCoinsButton(): Button {
    return new Button(this.tabListBlock.getLocator.locator('button:has-text("Coins")'), 'Вкладка «Coins»');
  }

  get tabBadgesButton(): Button {
    return new Button(this.tabListBlock.getLocator.locator('button:has-text("Badges")'), 'Вкладка «Badges»');
  }

  get selectedNumberBlock(): Block {
    return new Block(this.modal.locator('[data-testid*="SelectedNumber"]'), 'Всего участников');
  }

  get amountCurrencyField(): Input {
    return new Input(this.modal.locator('[data-testid*="AmountTextField"]').locator('input'), 'Количество валюты');
  }

  get commentField(): Input {
    return new Input(this.modal.locator('[data-testid*="CommentTextField"]').getByPlaceholder('Введите комментарий'), 'Комментарий');
  }

  get giveCurrencyButton(): Button {
    return new Button(this.modal.locator('[data-test-id="Button.Ok"]'), 'Выдать валюту');
  }

  get selectBadgeButton(): Button {
    return new Button(this.modal.locator('[data-testid*="selectBadgeButton"]'), 'Выбрать badge');
  }
}
