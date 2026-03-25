import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select } from '@ui/base/locators';
import { TribesSetModal } from '@ui/admin-app/elements/page-elements/gamification/tribes/tribes.set.modal';
// import { TribesSetModal } from '@ui/admin-app/elements/page-elements/gamification/tribes/modal/tribes.set.modal';

export class TribesSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TribesSetModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TribesSetModal(page);
  }

  get createTribeHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый трайб');
  }

  get saveButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Сохранить' }), 'Сохранить');
  }

  get breadcrumbTribesButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Трайбы")'), 'Хлебная крошка «Трайбы»');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.getByTestId('Containers.Tribes.DialogFormTribe.NameTextField').locator('input'), 'Название трайба');
  }

  get typeDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.CourseDropdown'), 'Курс');
  }

  get typeColorDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.ColorTextField'), 'Цвет');
  }

  get tribesFileField(): Input {
    return new Input(this.page.getByTestId('drag-drop-test-id').locator('input[type="file"]'), 'Выберите файл');
  }

  // get tribesInfoPreviewFileBlock() {
  //   return new Block(this.page.locator('[data-testid="Containers.Tribes.DialogFormTribe.PreviewFileBlock"]'));
  // }

  get typeBackgroundDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.BackgroundItem'), 'Подложка');
  }

  get avatarMasterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.BackgroundItem'), 'Подложка');
  }

  get masterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.MasterCombobox'), 'Мастер');
  }

  get createTribeButton(): Button {
    return new Button(this.page.locator('[data-test-id="Button.Ok"]'), 'Кнопка создания трайба');
  }
}

export default TribesSetPage;
