import { DataHelper, GeneratorHelper } from '../../../../../utils/helpers';
import * as schema from '../../../../../utils/graphql/generated/schema.generated';
import { MentorCheckRequest } from './mentor-check.request';

export class AdditionalAttributesRequest {
  // Расчет оценки за задание
  pointTask: number;
  percentageOfCompletion: number;
  softSkillPercentage: schema.SoftSkillPercentageInput[];
  // Р2Р–проверка
  p2pFormula: schema.P2pFormulasType;
  reviewUserCount: number;
  periodOfVerification: number;
  cookiesCount: number;
  percentageOfBonusP2p: number;
  // Код ревью
  maxCodeReviewCount: number;
  codeReviewDuration: number;
  codeReviewCost: number;
  codeReviewSkillPercentage: schema.SoftSkillPercentageInput[];
  // Автоматическая проверка
  firstMistakeAuto: boolean;
  percentageOfBonusAuto: number;
  // Навыки в групповом проекте
  groupSoftSkillPercentage: schema.SoftSkillPercentageInput[];
  // Обратная связь наставника
  percentageOfCompletionMentorCheck: schema.MentorCheckInput[];

  constructor(input: Partial<schema.AdditionalAttributesInput> = {}) {
    // Расчет оценки за задание
    this.pointTask = input.pointTask ?? GeneratorHelper.rangeNumber(1, 10000);
    this.percentageOfCompletion = input.percentageOfCompletion ?? GeneratorHelper.rangeNumber(1, 100);
    this.softSkillPercentage = input.softSkillPercentage ?? [];
    // Р2Р–проверка
    this.p2pFormula = input.p2pFormula ?? DataHelper.getRandomEnumValue(schema.P2pFormulasType);
    this.reviewUserCount = input.reviewUserCount ?? GeneratorHelper.rangeNumber(1, 10);
    this.periodOfVerification = input.periodOfVerification ?? GeneratorHelper.rangeNumber(1, 240);
    this.cookiesCount = input.cookiesCount ?? GeneratorHelper.rangeNumber(1, 5);
    this.percentageOfBonusP2p = input.percentageOfBonusP2p ?? GeneratorHelper.rangeNumber(1, 100);
    // Код ревью
    this.codeReviewSkillPercentage = input.codeReviewSkillPercentage ?? [];
    this.maxCodeReviewCount = input.maxCodeReviewCount ?? GeneratorHelper.rangeNumber(1, 10);
    this.codeReviewDuration = input.codeReviewDuration ?? GeneratorHelper.rangeNumber(1, 180);
    this.codeReviewCost = input.codeReviewCost ?? GeneratorHelper.rangeNumber(1, 100);
    // Автоматическая проверка
    this.firstMistakeAuto = input.firstMistakeAuto ?? true;
    this.percentageOfBonusAuto = input.percentageOfBonusAuto ?? GeneratorHelper.rangeNumber(1, 100);
    // Навыки в групповом проекте
    this.groupSoftSkillPercentage = input.groupSoftSkillPercentage ?? [];
    // Обратная связь наставника
    this.percentageOfCompletionMentorCheck =
      input.percentageOfCompletionMentorCheck ??
      [GeneratorHelper.rangeNumber(1, 100), GeneratorHelper.rangeNumber(1, 100)].map(
        (item, index) => new MentorCheckRequest({ orderNumber: index, percentage: item }),
      );
  }
}
