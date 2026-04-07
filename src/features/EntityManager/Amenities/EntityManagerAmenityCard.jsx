import Icon from '../../../components/Icon/Icon'; // Import the correct Icon component

const EntityManagerAmenityCard = ({
  id,
  icon,
  title,
  handleClickAmenityOrSpace,
  selected,
  masterDataDescription,
  children, // To render the file input and uploading text
  isSaved, // New prop
}) => {
  return (
    <>
      <div
        className={`group transition-all duration-300 ${isSaved ? 'cursor-not-allowed' : 'cursor-pointer'} border-2 rounded-lg border-primary ${selected
            ? 'border-teal-500 bg-teal-50 shadow-lg'
            : 'border-gray-200 bg-white hover:border-teal-400 hover:bg-teal-50 hover:shadow-md'
          }`}
        onClick={isSaved ? null : handleClickAmenityOrSpace}
      >
        <div className="p-4 md:p-6 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex md:items-start items-center space-x-4">
              <div
                className={`p-1 rounded-lg border-2 ${selected ? 'border-primary white-bg' : 'border-primary white-bg'
                  } transition-colors duration-300`}
              >
                <Icon
                  name={icon}
                  className={`h-14 w-16 md:w-16 md:h-16 ${selected ? 'text-teal-primary' : 'black-text'}`}
                />
              </div>
              <div>
                <h3
                  className={`font-semibold text-sm md:text-base mb-1 flex items-center gap-2 ${selected ? 'text-teal-primary' : 'text-gray'
                    }`}
                >
                  {title} {isSaved && <Icon name="Lock" className="w-4 h-4 md:w-5 md:h-5 text-gray" />}
                </h3>
                {masterDataDescription && (
                  <p className="text-xs md:text-sm text-gray">{masterDataDescription}</p>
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

export default EntityManagerAmenityCard;
