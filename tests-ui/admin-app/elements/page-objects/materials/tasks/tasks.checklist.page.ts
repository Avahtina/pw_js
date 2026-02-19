import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select } from '../../../../../base/locators';

export class TasksChecklistPage extends BasePage {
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

  // TODO Добавить data-testid атрибут
  get mainInfoIntroductionField(): Input {
    return new Input(this.page.getByTestId('RichTextEditor.EditorContent').getByRole('textbox').nth(0), 'Введение');
  }

  // TODO Добавить data-testid атрибут
  get mainInfoInstructionField(): Input {
    return new Input(this.page.getByTestId('RichTextEditor.EditorContent').getByRole('textbox').nth(1), 'Инструкция к проверке');
  }

  get mainInfoDescriptionField(): Input {
    return new Input(this.page.locator('[data-testid*="MainInformation.CommentTextField"]').locator('input'), 'Комментарий');
  }

  get mainInfoQuickActionsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="MainInformation.QuickActionsCombobox"]'), 'Быстрые действия >');
  }

  sectionCategoryDropdown(sectionNumber: number): Select {
    return new Select(
      this.page.locator(`[data-testid*="SectionItem.${sectionNumber}.CategoryDropdown"]`),
      `Секция ${sectionNumber}: Категория секции`,
    );
  }

  sectionTitleField(sectionNumber: number): Input {
    return new Input(
      this.page.locator(`[data-testid*="SectionItem.${sectionNumber}.NameTextField"]`).locator('input'),
      `Секция ${sectionNumber}: Название`,
    );
  }

  // TODO Добавить data-testid атрибут
  sectionDescriptionField(sectionNumber: number): Input {
    return new Input(this.page.getByTestId('RichTextEditor.EditorContent').getByRole('textbox').nth(2), `Секция ${sectionNumber}: Описание`);
  }

  questionBlock(sectionNumber: number): Select {
    return new Select(
      this.page.getByTestId(`Task.TaskInformation.ChecklistCreating.ChecklistCreating.QuestionItem.${sectionNumber}.Question`),
      `Секция ${sectionNumber}`,
    );
  }

  questionTitleField(questionNumber: number): Input {
    return new Input(
      this.questionBlock(questionNumber).getLocator.locator(`[data-testid*="QuestionItem.${questionNumber}.NameTextField"]`).locator('input'),
      `Вопрос ${questionNumber}: Название`,
    );
  }

  // TODO Добавить data-testid атрибут
  questionDescriptionField(questionNumber: number): Input {
    return new Input(this.page.getByTestId('RichTextEditor.EditorContent').getByRole('textbox').nth(3), `Вопрос ${questionNumber}: Описание`);
  }

  questionAnswerTypeDropdown(questionNumber: number): Select {
    return new Select(
      this.page.locator(`[data-testid*="QuestionItem.${questionNumber}.AnswerTypeDropdown"]`),
      `Вопрос ${questionNumber}: Тип ответа на вопрос`,
    );
  }
}
