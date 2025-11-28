import { ContextContainer, createNewAPIContext } from '../../utils/context/default.context';

export class ApiInit {
  contextContainer: ContextContainer;

  constructor(requestContext: ContextContainer) {
    this.contextContainer = requestContext;
  }

  get currentContext(): ContextContainer {
    return this.contextContainer;
  }

  static async create(): Promise<ApiInit> {
    const contextContainer = await createNewAPIContext();
    return new ApiInit(contextContainer);
  }
}
