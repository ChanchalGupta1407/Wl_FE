import { fas } from '@fortawesome/free-solid-svg-icons';

export const getFontAwesomeIcon = (iconName) => {
  if (!iconName) return null;
  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

  if (allFontAwesomeIcons.includes(iconName)) {
    const iconKey = Object.keys(fas).find(
      (key) => fas[key] && typeof fas[key] === 'object' && fas[key].iconName === iconName,
    );
    if (iconKey) {
      return fas[iconKey];
    }
  }
  return null;
};
