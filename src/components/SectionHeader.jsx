import React from "react";
import { IoChevronDownCircleOutline, IoChevronUpCircleOutline } from "react-icons/io5";
import { MdInfoOutline } from "react-icons/md";

const SectionHeader = ({ title, isOpen, onToggle, infoText, }) => {
    return (
        <div className="flex items-center justify-between mt-4 mb-4">
            <div className="flex items-center">
                <h2 className="text-lg md:text-2xl font-semibold text-gray-600">{title}</h2>
                <div className="cursor-pointer ml-1 md:ml-2" onClick={onToggle}>
                    {isOpen ? (
                        <IoChevronUpCircleOutline size={24} />
                    ) : (
                        <IoChevronDownCircleOutline size={24} />
                    )}
                </div>
            </div>
            <div className="relative group">
                <MdInfoOutline className="text cursor-pointer" size={24} />
                <div className="absolute right-0 md:left-auto top-full mt-2 md:mt-0 md:top-1/2 md:transform md:-translate-y-1/2 bg-black text-white text-xs md:text-sm p-2 rounded invisible group-hover:visible w-36 md:w-auto md:whitespace-nowrap">
                    {infoText}
                </div>
            </div>
        </div>
    );
};

export default SectionHeader;