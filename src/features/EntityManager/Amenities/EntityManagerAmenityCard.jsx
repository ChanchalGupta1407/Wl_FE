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
        className={`w-full group transition-all duration-300 ${isSaved ? 'cursor-not-allowed' : 'cursor-pointer'} border-2 rounded-lg border-primary ${selected
            ? 'border-teal-500 bg-teal-50 shadow-lg'
            : 'border-gray-200 bg-white hover:border-teal-400 hover:bg-teal-50 hover:shadow-md'
          }`}
        onClick={isSaved ? null : handleClickAmenityOrSpace}
      >
        <div className="p-4 md:p-6 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 min-w-0">
            <div className="flex flex-1 items-start gap-4 min-w-0">
              <div
                className={`flex items-center justify-center p-3 rounded-lg border-2 ${selected ? 'border-primary bg-white' : 'border-primary bg-white'
                  } transition-colors duration-300`}
              >
                <Icon
                  name={icon}
                  className={`h-12 w-12 md:h-14 md:w-14 ${selected ? 'text-[#0d9488]' : 'text-black'}`}
                />
              </div>
              <div className="min-w-0">
                <h3
                  className={`font-semibold text-sm md:text-base mb-1 flex flex-wrap items-center gap-2 ${selected ? 'text-[#0d9488]' : 'text-gray-600'
                    }`}
                >
                  {title} {isSaved && <Icon name="Lock" className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />}
                </h3>
                {masterDataDescription && (
                  <p className="text-xs md:text-sm text-gray-600">{masterDataDescription}</p>
                )}
              </div>
            </div>

            <div onClick={(e) = className="cursor-pointer"> e.stopPropagation()} className="flex items-center gap-2 min-w-0">
              {children} {/* Render children here (file input, uploading text) */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EntityManagerAmenityCard;
