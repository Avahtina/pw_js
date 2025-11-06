import { expect as baseExpect } from '@playwright/test';
import { BaseActionsApi } from '../../tests-api/api-methods/base-actions.api';

export const expect = baseExpect.extend({
  toBeApiStatus<T>(received: BaseActionsApi<T>, expectedStatus = 200) {
    const actualStatus = received.getStatus;
    const body = received.getBody;
    const pass = actualStatus === expectedStatus;

    if (!pass) {
      const formattedBody = body ? `\n\nBody:\n${JSON.stringify(body, null, 2)}` : '';
      const failureLog = `Expected: ${expectedStatus}\nReceived: ${actualStatus}${formattedBody}`;

      return {
        pass: false,
        // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
        message: () => failureLog,
        actual: actualStatus,
        expected: expectedStatus,
      };
    }

    return {
      pass: true,
      // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
      message: () => '',
      actual: actualStatus,
      expected: expectedStatus,
    };
  },
});
