import Icon from '../../../components/Icon/Icon'; // Import the correct Icon component

// Remove unused FontAwesome imports
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { fas } from '@fortawesome/free-solid-svg-icons';
// import { getFontAwesomeIcon } from '../../../utils/icons';

const EntityManagerSpaceCard = ({
  id,
  icon,
  title,
  handleClickAmenityOrSpace,
  selected,
  masterDataDescription,
  children, // To render the file input and uploading text
}) => {
  return (
    <>
      <div
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg border-primary ${
          selected
            ? 'border-primary shadow-lg'
            : 'hover:border-primary hover:shadow-md border-gray-200'
        }`}
        onClick={handleClickAmenityOrSpace}
      >
        <div className="p-6  xl:py-3 xl:px-3 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div
                className={`p-0 rounded-lg ${
                  selected ? 'bg-white border-2 border-primary' : 'bg-white border-2 border-primary'
                } transition-colors duration-300`}
              >
                <Icon
                  name={icon}
                  className={`h-14 w-16 ${selected ? 'text-white' : 'text-black'}`}
                />
              </div>
              <div>
                <h3 className="font-semibold md:text-lg text-gray-900 mb-1">{title}</h3>
                {masterDataDescription && (
                  <p className="text-sm text-gray-600">{masterDataDescription}</p>
                )}
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
              {children} {/* Render children here (file input, uploading text) */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default EntityManagerSpaceCard;
