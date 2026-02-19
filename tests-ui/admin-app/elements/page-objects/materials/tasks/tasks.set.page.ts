import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';
import { TaskPublishModal } from '../../../page-elements/materials/tasks/modal/task-publish.modal';

export class TasksSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  taskPublishModal: TaskPublishModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.taskPublishModal = new TaskPublishModal(page);
  }

  get breadcrumbTasksButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Задание")'), 'Хлебная крошка «Задание»');
  }

  get createTaskHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новое задание');
  }

  get createTaskButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать задание' }), 'Создать задание');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.locator('[name="name"]'), 'Название задания');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="tags"]'), 'Теги');
  }

  get projectTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="assignmentType"]'), 'Тип проекта');
  }

  get taskSolutionTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="taskSolutionType"]'), 'Тип загрузки решения');
  }

  // Настройки группового проекта

  get teamFormatDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="teamCreateOptionDropdown"]'), 'Вид формирования команды');
  }

  get teamLocationDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="teamLocationDropdown"]'), 'Локация команды');
  }

  get commandTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="teamCreateOptionDropdown"]'), 'Вид формирования команды');
  }

  get taskSettingsMinField(): Input {
    return new Input(this.page.locator('[data-testid*="GroupTaskSettings.slider.min-field"]').locator('input'), 'Количество участников (минимум)');
  }

  get taskSettingsMaxField(): Input {
    return new Input(this.page.locator('[data-testid*="GroupTaskSettings.slider.max-field"]').locator('input'), 'Количество участников (максимум)');
  }

  get taskSettingsCheckbox(): Switch {
    return new Switch(
      this.page.locator('[data-testid*="GroupTaskSettings.switch"]').locator('input'),
      'Разрешать участникам команды капитулировать с проекта',
    );
  }

  get durationAutoDisbandmentField(): Input {
    return new Input(
      this.page.locator('[data-testid*="GroupTaskSettings.durationAutoDisbandment"]').locator('input'),
      'Дней на автоматическое расформирование',
    );
  }

  // GIT

  get gitBlock(): Block {
    return new Block(this.page.locator('[data-testid*="GitInformation.cardRoot"]'), 'GIT-проекты');
  }

  get gitMasterBlock(): Block {
    return new Block(
      this.gitBlock.getLocator.locator('[class*="gitProjectInfo"]:has-text("Ссылка на мастер GIT-проекта")'),
      'Ссылка на мастер GIT-проекта',
    );
  }

  get gitPublicBlock(): Block {
    return new Block(
      this.gitBlock.getLocator.locator('[class*="gitProjectInfo"]:has-text("Ссылка на публичный GIT-проект")'),
      'Ссылка на публичный GIT-проект',
    );
  }

  get gitFooterErrorBlock(): Block {
    return new Block(this.gitBlock.getLocator.locator('[data-testid*="GitFooter.error"]'), 'Ошибка в блоке GIT-проекты');
  }

  get gitProjectVersionBlock(): Block {
    return new Block(this.gitBlock.getLocator.locator('[data-testid*="gitProjectVersion"]'), 'Версия GIT-проекта');
  }

  get gitProjectImageBlock(): Block {
    return new Block(this.gitBlock.getLocator.locator('[data-testid*="gitProjectImage"]'), 'Образ GIT-проекта');
  }

  get gitPublishButton(): Button {
    return new Button(this.gitBlock.getLocator.locator('button:has-text("Опубликовать")'), 'Опубликовать GIT-проект');
  }

  // Проекты

  get projectsBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.MainTaskInformation.ProjectsInformation.cardRoot'), 'Проекты');
  }

  get projectsGoToProjectsButton(): Button {
    return new Button(this.projectsBlock.getLocator.locator('button:has-text("Перейти к проектам")'), 'Перейти к проектам');
  }

  get projectsProjectCardButton(): Button {
    return new Button(this.projectsBlock.getLocator.locator('[data-testid*="Project.projectCard"]'), 'Карточка проекта');
  }

  // Дополнительные материалы

  get additionalInfoBlock(): Block {
    return new Block(this.page.locator('[data-testid*="AdditionalInformation.cardRoot"]'), 'Дополнительные материалы');
  }

  get additionalInfoFileField(): Input {
    return new Input(this.additionalInfoBlock.getLocator.locator('input[type="file"]'), 'Загрузить файл');
  }

  get additionalInfoPreviewFileBlock(): Block {
    return new Block(this.additionalInfoBlock.getLocator.getByTestId('file-preview-chip-test-id'), 'Превью файла');
  }

  get additionalInfoPreviewFileDeleteIconButton(): Button {
    return new Button(this.additionalInfoPreviewFileBlock.getLocator.locator('#uiKit-close'), 'Удалить файла');
  }

  async openMaterialsTaskCard(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/main`);
  }
}
