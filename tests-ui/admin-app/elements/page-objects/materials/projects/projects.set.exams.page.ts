import { ProjectsSetPage } from './projects.set.page';
import { Block, Input, Select, Switch } from '../../../../../base/locators';

export class ProjectsSetExamsPage extends ProjectsSetPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый экзаменационный проект');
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

  get stageDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="stageDropdown"]'), 'Параллель');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="examTagsCombobox"]'), 'Теги');
  }

  // Настройки повторного прохождения

  get attemptCountingFormulaDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="attemptCountingFormulaDropdown"]'), 'Вид формулы финальной сборки');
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

  get publicationInfoErrorTextBlock(): Block {
    return new Block(
      this.publicationInfoBlock.getLocator.locator('[data-testid*="publicationError.text"]'),
      'Уровень публикации должен быть глобальный',
    );
  }
}
