import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button, Input, Select } from '@ui/base/locators';

export class TribesSetModal extends ModalElement {
  constructor(page: Page) {
    super(page);
    this.modal = this.page.locator('[role="dialog"]');
  }

  get createTribeHeaderBlock(): Block {
    return this.headerBlock('Новый трайб');
  }

  get saveButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Сохранить' }), 'Сохранить');
  }

  get titleField(): Input {
    return new Input(this.page.getByTestId('Containers.Tribes.DialogFormTribe.NameTextField').locator('input'), 'Название трайба');
  }

  get stageDropdown(): Select {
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

  get masterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Tribes.DialogFormTribe.MasterCombobox'), 'Мастер');
  }

  get createTribeButton(): Button {
    return new Button(this.page.locator('[data-test-id="Button.Ok"]'), 'Кнопка создания трайба');
  }

  backgroundCardButton(imageNumber: number): Button {
    return new Button(
      this.page
        .locator('[class*="backgrounds-660"]')
        .nth(0)
        .getByTestId('Containers.Tribes.DialogFormTribe.BackgroundItem')
        .nth(imageNumber - 1),
      'Подложка',
    );
  }

  masterAvatarCardButton(imageNumber: number): Button {
    return new Button(
      this.page
        .locator('[class*="backgrounds-660"]')
        .nth(1)
        .getByTestId('Containers.Tribes.DialogFormTribe.BackgroundItem')
        .nth(imageNumber - 1),
      'Подложка',
    );
  }
}
