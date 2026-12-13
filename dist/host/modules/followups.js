import { createSubmodulePlugin } from '../index.js';
const plugin = createSubmodulePlugin("followups");
export const name = plugin.name;
export const inject = plugin.inject;
export const apply = plugin.apply;
export default plugin;
