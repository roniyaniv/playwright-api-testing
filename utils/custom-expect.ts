import { expect as baseExpect } from '@playwright/test';
import { APILogger } from './logger';
import { validateSchema } from './schema-validator';

let apiLogger: APILogger

declare global {
  namespace PlaywrightTest {
    interface Matchers<R, T>{
      shouldEqual(expected: T): R
      shouldBeLessThanOrEqual(expected: T): R
      toMatchSchema(dirName: string, fileName: string, shouldCreateSchema?: boolean): Promise<R>
    }
  }
}

export const setCustomExpectLogger = (logger: APILogger) => {
  apiLogger = logger
}

export const expect = baseExpect.extend({

  // change shouldCreateSchema default to `true` to recreate all schemas
  async toMatchSchema(received: any, dirName: string, fileName: string, shouldCreateSchema: boolean = false) {

    let pass: boolean;
    let logs: string = ''
    let message: string = ''

    try {
      await validateSchema(dirName, fileName, received, shouldCreateSchema)
      pass = true;
      message = `Schema validation passed`
    } catch (e: any) {
      pass = false;
      const logs = apiLogger.getRecentLogs()
      message = `${e.message}\n\nRecent API Activity: \n${logs}` 
    }

    return {
      message: () => message,
      pass,
    };

  },

  async shouldEqual(received: any, expected: any) {

    let pass: boolean;
    let logs: string = ''

    try {
      baseExpect(received).toEqual(expected);
      pass = true;
      if (this.isNot) {
        logs = apiLogger.getRecentLogs()
      }
    } catch (e: any) {
      pass = false;
      logs = apiLogger.getRecentLogs()
    }

    const hint = this.isNot ? 'not' : ''

    const message = this.utils.matcherHint('shouldEqual', undefined, undefined, { isNot: this.isNot }) +
      '\n\n' +
      `Expected: ${hint} ${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(received)}\n\n` +
      `Recent API activity: \n${logs}`

    return {
      message: () => message,
      pass,
    };

  },

  async shouldBeLessThanOrEqual(received: any, expected: any) {

    let pass: boolean;
    let logs: string = ''

    try {
      baseExpect(received).toBeLessThanOrEqual(expected);
      pass = true;
      if (this.isNot) {
        logs = apiLogger.getRecentLogs()
      }
    } catch (e: any) {
      pass = false;
      logs = apiLogger.getRecentLogs()
    }

    const hint = this.isNot ? 'not' : ''

    const message = this.utils.matcherHint('toBeLessThanOrEqual', undefined, undefined, { isNot: this.isNot }) +
      '\n\n' +
      `Expected: ${hint} ${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(received)}\n\n` +
      `Recent API activity: \n${logs}`

    return {
      message: () => message,
      pass,
    };

  }

});