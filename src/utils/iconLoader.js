/**
 * Centralized icon loader.
 * Vite's import.meta.glob strictly requires static strings, and bare specifiers fail in its glob engine.
 * We abstract the required absolute node_modules search path here so components stay clean.
 */
export const icons = import.meta.glob('../../node_modules/@deotech-solutions/icon-library/src/icons/*.js');

export const getIconModule = async (iconName) => {
  if (!iconName) return null;
  const target = `/${iconName}.js`.toLowerCase();
  const keys = Object.keys(icons);
  const path = keys.find(key => key.toLowerCase().endsWith(target));
  
  if (path) {
    try {
      const module = await icons[path]();
      return module.default;
    } catch (e) {
      console.error(`Failed to load icon module at ${path}`, e);
      return null;
    }
  } else {
    console.warn(`Icon "${iconName}" (target: ${target}) not found in available paths:`, keys.length);
  }
  return null;
};
