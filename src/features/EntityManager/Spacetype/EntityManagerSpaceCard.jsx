import Icon from '../../../components/Icon/Icon'; // Import the correct Icon component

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
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg border-primary ${selected
          ? 'border-teal-500 bg-teal-50 shadow-lg'
          : 'border-gray-200 bg-white hover:border-teal-400 hover:bg-teal-50 hover:shadow-md'
          }`}
        onClick={handleClickAmenityOrSpace}
      >
        <div className="p-4 md:p-5 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div
                className={`w-16 h-16 md:w-20 md:h-20 md:p-2 p-0 rounded-lg border-2 border-primary bg-white transition-colors duration-300 flex items-center justify-center shrink-0`}
              >
                <Icon
                  name={icon}
                  className={`h-14 w-16 md:w-16 md:h-16 ${selected ? 'text-[#0d9488]' : 'text-black'}`}
                />
              </div>
              <div>
                <h3 className="font-semibold text-sm md:text-base mb-1 flex items-center gap-2 text-gray-600">{title}</h3>
                {masterDataDescription && (
                  <p className="text-xs md:text-sm text-gray-600">{masterDataDescription}</p>
                )}
              </div>
            </div>

            <div onClick={(e) = className="cursor-pointer"> e.stopPropagation()} className="flex items-center gap-2">
              {children} {/* Render children here (file input, uploading text) */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default EntityManagerSpaceCard;
