import { createSubmodulePlugin } from '../index.js';
const plugin = createSubmodulePlugin("workflow");
export const name = plugin.name;
export const inject = plugin.inject;
export const apply = plugin.apply;
export default plugin;
