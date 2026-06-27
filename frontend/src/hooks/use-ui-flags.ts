import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const useUiFlags = <T extends Record<string, string | number> | Record<string, never>>(flags: T) => {
    const [searchParams] = useSearchParams();
    const [uiState, setUiState] = useState<T>(flags);

    useEffect(() => {
        const obj = { ...flags } as T;
        Object.keys(flags).map((key) => {
            if (searchParams.has(key) && searchParams.get(key) !== null) {
                if (typeof flags[key] === "number") {
                    obj[key] = Number(searchParams.get(key));
                }

                obj[key] = searchParams.get(key) as string;
            }
        })

        setUiState(obj);

    }, [searchParams]);

    return uiState;
}

export default useUiFlags;