import { useEffect, useState } from "react";

const useMediaQuery = ({
    maxWidth = null,
    minWidth = 0,
    minHeight = 0,
    maxHeight = null
}: {
    maxWidth?: number | null,
    minWidth?: number,
    maxHeight?: number | null,
    minHeight?: number
}) => {
    const [isCorrectScreenSize, setIsCorrectScreenSize] = useState(false);

    useEffect(() => {
        const handleResizeScreen = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;

            if (
                ((maxWidth === null || width < maxWidth) && width > minWidth) &&
                ((maxHeight === null || height < maxHeight) && height > minHeight)
            ) {
                setIsCorrectScreenSize(true);
            }
            else {
                setIsCorrectScreenSize(false);
            }
        }
        handleResizeScreen();
        window.addEventListener("resize", handleResizeScreen);
        return () => {
            window.removeEventListener("resize", handleResizeScreen);
        }
    }, [maxHeight,maxWidth,minHeight,minWidth])
    return isCorrectScreenSize;
}

export default useMediaQuery;