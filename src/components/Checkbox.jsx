import { useEffect, useRef } from "react";

const Checkbox = ({
    checked = false,
    onChange,
    disabled = false,
    indeterminate = false,
    label,
    ariaLabel = "Select message"
}) => {
    const inputRef = useRef(null);

    // Handle partially selected state
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.indeterminate = indeterminate;
        }
    }, [indeterminate]);


    return (
        <label
            className={`flex shrink-0 items-center gap-2 
                ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
            `}
        >
            <span className="animated-checkbox">
                {/* Accessible native checkbox */}
                <input
                    ref={inputRef}
                    type="checkbox"
                    checked={checked}
                    onChange={onChange}
                    disabled={disabled}
                    aria-label={label || ariaLabel}
                    className="sr-only"
                />
                {/* Animated checkbox icon */}
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    aria-hidden="true"
                >
                    <path
                        className="checkbox-outline"
                        d="M1 9V3.5C1 2 2 1 3.5 1H14.5C16 1 17 2 17 3.5V14.5C17 16 16 17 14.5 17H3.5C2 17 1 16 1 14.5V9Z"
                    />
                    <polyline
                        className="checkbox-tick"
                        points="1 9 7 14 15 4"
                    />
                    <path
                        className="checkbox-mixed"
                        d="M4 9H14"
                    />
                </svg>
            </span>

            {/* Optional checkbox label */}
            {label && (<span className="text-sm text-gray-700"> {label} </span>)}
        </label>
    );
};

export default Checkbox;