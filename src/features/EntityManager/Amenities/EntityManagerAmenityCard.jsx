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
        className={`group transition-all duration-300 ${
          isSaved ? 'cursor-not-allowed' : 'cursor-pointer'
        } border-2 rounded-lg ${
          selected
            ? 'border-teal-500 bg-teal-50 shadow-lg'
            : 'border-gray-200 bg-white hover:border-teal-400 hover:bg-teal-50 hover:shadow-md'
        }`}
        onClick={isSaved ? null : handleClickAmenityOrSpace}
      >
        <div className="p-6 xl:py-3 xl:px-3 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div
                className={`p-1 rounded-lg border-2 ${
                  selected ? 'border-teal-500 bg-white' : 'border-primary bg-white'
                } transition-colors duration-300`}
              >
                <Icon
                  name={icon}
                  className={`h-14 w-16 ${selected ? 'text-teal-600' : 'text-black'}`}
                />
              </div>
              <div>
                <h3
                  className={`font-semibold md:text-lg mb-1 flex items-center gap-2 ${
                    selected ? 'text-teal-700' : 'text-gray-900'
                  }`}
                >
                  {title} {isSaved && <Icon name="Lock" className="w-5 h-5 text-gray-500" />}
                </h3>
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

export default EntityManagerAmenityCard;
