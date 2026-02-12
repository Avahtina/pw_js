import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';
import { BadgesSetModal } from '../../../page-elemenst/gamification/badges/modal/badges.set.modal';

export class BadgesSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: BadgesSetModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new BadgesSetModal(page);
  }

  get newBadgeHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Создать badge');
  }

  get saveButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Сохранить' }), 'Сохранить');
  }

  get breadcrumbBadgesButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Список badges")'), 'Хлебная крошка «Список badges»');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.getByTestId('Containers.Badge.Form.Info.NameTextField').locator('input'), 'Название');
  }

  get descriptionField(): Input {
    return new Input(this.page.getByTestId('Containers.Badge.Form.Info.DescriptionTextField').getByRole('textbox'), 'Описание');
  }

  get typeDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Badge.Form.Info.TypeDropdown'), 'Тип');
  }

  get campusDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Badge.Form.Info.CampusDropdown').getByRole('combobox'), 'Кампус');
  }

  get emblemFileField(): Button {
    return new Button(this.page.getByTestId('drag-drop-test-id').locator('input[type="file"]'), 'Выбор файла для загрузки');
  }

  // Награды

  get rewardsSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.Badge.Form.Ranks.IsRewardsIncludedSwitch'), 'Награды включены');
  }

  get rankingSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.Badge.Form.Ranks.IsDivisionRanksSwitch'), 'Деление на ранги');
  }

  get awardPointsField(): Input {
    return new Input(this.page.getByTestId('Containers.Badge.Form.Ranks.Rank.Award.PointsTextField').locator('input'), 'Кол-во очков награды');
  }

  get awardsDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Badge.Form.Ranks.Rank.Award.AwardCombobox'), 'Тип награды');
  }

  get addAwardButton(): Button {
    return new Button(this.page.getByTestId(`Containers.Badge.Form.Ranks.Rank.Award.AddAwardButton`), `Добавить награду`);
  }

  get deleteAwardButton(): Button {
    return new Button(this.page.getByTestId(`Containers.Badge.Form.Ranks.Rank.Award.DeleteAwardButton`), `Удалить награду`);
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="rank"]'), 'Список рангов');
  }

  rankItemBlock(title: string): Block {
    return new Block(
      this.page.locator(`[data-testid="Containers.Badge.Form.Ranks.Rank"]:has([class*="rankName"]:text-is("${title}"))`),
      `Ранг: ${title}`,
    );
  }

  rankAwardsDropdown(title: string): Select {
    return new Select(
      this.rankItemBlock(title).getLocator.locator(`[data-testid="Containers.Badge.Form.Ranks.Rank.Award.AwardCombobox"]`),
      'Тип наградыs',
    );
  }

  rankAwardPointsField(title: string): Input {
    return new Input(
      this.rankItemBlock(title).getLocator.locator('[data-testid="Containers.Badge.Form.Ranks.Rank.Award.PointsTextField"]').locator('input'),
      'Кол-во очков награды',
    );
  }
}
