/**
 * Host entry for dsh-sidebar-chat.
 * Exposes the Cordis host service marker `dshSidebarChatHost` so dependent
 * plugins (such as `dsh-side-question`) can declare a mandatory dependency
 * on `dsh-sidebar-chat` on both host and client surfaces.
 */
export const name = 'dsh-sidebar-chat';

export function apply(ctx) {
  const api = {
    name: 'dsh-sidebar-chat',
    version: '0.1.3',
  };
  if (typeof ctx?.reflect?.provide === 'function') {
    const dispose = ctx.reflect.provide('dshSidebarChatHost', api);
    ctx.effect(() => () => {
      void dispose();
    }, 'dsh-sidebar-chat: host service');
  }
}
