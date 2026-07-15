type SetStateAction = {
    type: "SET_STATE";
    state: Record<string, unknown>;
};

export const generateUserToken = async (
    dispatch: (action: SetStateAction) => void
) => {
    const response = await fetch("/api/create_user_token", { method: "POST" });
    if (!response.ok) {
        dispatch({ type: "SET_STATE", state: { userToken: null, userId: null } });
        return;
    }

    const data = await response.json();
    if (data) {
        if (data.error != null) {
            dispatch({
                type: "SET_STATE",
                state: {
                    linkToken: null,
                    linkTokenError: data.error,
                },
            });
            return;
        }

        dispatch({
            type: "SET_STATE",
            state: {
                userToken: data.user_token || null,
                userId: data.user_id || null,
            },
        });
        return data.user_token || data.user_id;
    }
};

export const generateLinkToken = async (
    isPaymentInitiation: boolean,
    dispatch: (action: SetStateAction) => void
) => {
    const path = isPaymentInitiation
        ? "/api/create_link_token_for_payment"
        : "/api/create_link_token";
    const response = await fetch(path, {
        method: "POST",
    });

    if (!response.ok) {
        let errorDetail;
        try {
            const data = await response.json();
            errorDetail = data.error || {
                error_code: data.error_code || "UNKNOWN",
                error_type: data.error_type || "API_ERROR",
                error_message:
                    data.error_message || `Request failed with status ${response.status}`,
            };
        } catch {
            errorDetail = {
                error_code: "UNKNOWN",
                error_type: "API_ERROR",
                error_message: `Request failed with status ${response.status}`,
            };
        }

        dispatch({
            type: "SET_STATE",
            state: { linkToken: null, linkTokenError: errorDetail },
        });
        return;
    }

    const data = await response.json();
    if (data) {
        if (data.error != null) {
            dispatch({
                type: "SET_STATE",
                state: {
                    linkToken: null,
                    linkTokenError: data.error,
                },
            });
            return;
        }

        dispatch({ type: "SET_STATE", state: { linkToken: data.link_token } });
    }

    localStorage.setItem("link_token", data.link_token);
};
