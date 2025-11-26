import PropTypes from "prop-types";

const Button = ({
    type = "button",
    className = "",
    textColor = "",
    bgColor = "",
    onClick,
    children,
    disabled = false,
    title = "",
}) => {
    return (
        <button
            type={type}
            className={`p-1 rounded ${textColor} ${bgColor} ${className} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
            onClick={disabled ? undefined : onClick}
            disabled={disabled}
            role="button"
            aria-label={title || undefined}
        >
            {children} </button>
    );
};

Button.propTypes = {
    type: PropTypes.string,
    className: PropTypes.string,
    textColor: PropTypes.string,
    bgColor: PropTypes.string,
    onClick: PropTypes.func,
    children: PropTypes.node,
    disabled: PropTypes.bool,
    title: PropTypes.string,
};

export default Button;
