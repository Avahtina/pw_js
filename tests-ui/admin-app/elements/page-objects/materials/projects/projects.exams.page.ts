import { Page } from '@playwright/test';
import { BaseElement } from 'base/elements/platform-elements';

import { BasePage } from '../../../../../base/elements/page-objects/base-page';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';

export class ProjectsExamsPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый экзаменационный проект');
  }

  get createProjectButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать проект' }), 'Создать проект');
  }

  get breadcrumbProjectsButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Проекты")'), 'Хлебная крошка «Проекты»');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.locator('[name="name"]'), 'Название');
  }

  get descriptionField(): Input {
    return new Input(this.page.locator('[name="idea"]'), 'Описание');
  }

  get durationField(): Input {
    return new Input(this.page.locator('[name="laboriousness"]'), 'Длительность (в часах)');
  }

  get subjectDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="subjectDropdown"]'), 'Предмет');
  }

  get subjectField(): Input {
    return new Input(this.page.locator('[data-testid*="subjectDropdown"]').locator('input'), 'Предмет');
  }

  get stageDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="stageDropdown"]'), 'Параллель');
  }

  get stageField(): Input {
    return new Input(this.page.locator('[data-testid*="stageDropdown"]').locator('input'), 'Параллель');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="examTagsCombobox"]'), 'Теги');
  }

  get tagsField(): Input {
    return new Input(this.page.locator('[data-testid*="examTagsCombobox"]').locator('input'), 'Теги');
  }

  // Настройки повторного прохождения

  get attemptCountingFormulaDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="attemptCountingFormulaDropdown"]'), 'Вид формулы финальной сборки');
  }

  get attemptCountingFormulaField(): Input {
    return new Input(this.page.locator('[data-testid*="attemptCountingFormulaDropdown"]').locator('input'), 'Вид формулы финальной сборки');
  }

  get limitedAttemptsSwitch(): Switch {
    return new Switch(this.page.locator('[data-testid*="isUnlimitedAttemptsSwitch"]').locator('input'), 'Ограниченное кол-во попыток');
  }

  get maxAttemptsField(): Input {
    return new Input(this.page.locator('[data-testid*="attemptsCountInput"]').locator('input'), 'Кол-во попыток выполнения');
  }

  // Блок «Уровень публикации»

  get publicationInfoBlock(): Block {
    return new Block(this.page.locator('[data-testid*="PublicationInfo.container"]'), 'Уровень публикации');
  }

  get publicationLevelDropdown(): Select {
    return new Select(this.publicationInfoBlock.getLocator.locator('[class*="scopeDropdown"]'), 'Уровень публикации');
  }

  get publicationLevelField(): Input {
    return new Input(this.publicationInfoBlock.getLocator.locator('[class*="scopeDropdown"]').locator('input'), 'Уровень публикации');
  }

  get publicationInfoErrorTextBlock(): Block {
    return new Block(
      this.publicationInfoBlock.getLocator.locator('[data-testid*="publicationError.text"]'),
      'Уровень публикации должен быть глобальный',
    );
  }

  async openMaterialsProjectCard(projectId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/exams/${projectId}/project`);
  }
}
