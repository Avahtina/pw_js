import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select } from '../../../../../base/locators';

export class CheckListPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get checkListHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Создание чек-листа');
  }
  get exportButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Экспортировать' }), 'Экспортировать');
  }
  // Общая информация

  get mainInfoLanguagesDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInformation.LanguageDropdown"]'), 'Языки');
  }

  get mainInfoTitleField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInformation.NameTextField"]').locator('input'), 'Название');
  }

  get mainInfoCommentField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInformation.CommentTextField"]').locator('input'), 'Комментарий');
  }

  get mainInfoQuickActionsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInformation.QuickActionsCombobox"]'), 'Быстрые действия >');
  }

  get checklistCreatingDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="ChecklistCreating.SectionItem.1.CategoryDropdown"]'), 'Категория секции');
  }
  get sectionNameTextField(): Input {
    return new Input(this.page.locator('[data-testid*="ChecklistCreating.SectionItem.1.NameTextField"]').locator('input'), 'Название');
  }

  get questionNameTextField(): Input {
    return new Input(this.page.locator('[data-testid*="ChecklistCreating.QuestionItem.1.NameTextField"]').locator('input'), 'Название');
  }

  get editorContentTextField(): Input {
    return new Input(this.page.locator('[data-testid*="RichTextEditor.EditorContent"]').locator('input'), 'Описание');
  }

  get answerTypeDropdown(): Select {
    return new Select(
      this.page.locator('[data-testid*="Task.TaskInformation.ChecklistCreating.ChecklistCreating.QuestionItem.1.AnswerTypeDropdown"]'),
      'Тип ответа на вопрос',
    );
  }
}
