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

export { PiAddressBook } from 'react-icons/pi';
export { RiLockPasswordLine } from 'react-icons/ri';
export { HiOutlineMail } from 'react-icons/hi';
export { LuContact } from 'react-icons/lu';
export { FiUser } from 'react-icons/fi';
export { MdOutlinePermIdentity } from 'react-icons/md';
export { FaEye, FaEyeSlash } from 'react-icons/fa';
