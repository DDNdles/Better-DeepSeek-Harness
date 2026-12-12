declare module '@deepseek-ai/dsh-typert-protocol' {
  import type { Context } from '@deepseek-ai/cordis';
  import { TypertRemoteService as NativeService, type TypertGatewayBindingOptions } from '#native-typert';
  export * from '#native-typert';

  export abstract class TypertRemoteService<T = never> extends NativeService<T> {
    protected constructor(ctx: Context, serviceKey: string, options?: TypertGatewayBindingOptions);
    protected constructor(ctx: { get?(key: string): unknown }, serviceKey: 'dshArchiveManager');
  }
}
