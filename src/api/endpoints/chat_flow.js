import { API_ENDPOINTS } from "../../constants/urls";
import { apiClient as axiosInstance } from "../client/index";
import { getAuthHeaders } from "../client/authHeaders";
import { MIP_CHECK_INS_PARAM, MIP_CHECK_INS_SOCKET } from "../../constants/dynamic-chat";


/**
 * A chat's history. Always sends mip_check_ins=socket: the backend then writes no MIP check-in
 * here and says in the response whether one is due (the chat page opens the socket to receive it).
 * `extraParams` adds query parameters, e.g. { limit: 1 } for a one-row "is one due?" check.
 * `signal` (optional AbortSignal) cancels the request: it then rejects, without an error log.
 */
export async function getChatsFromDB(session, extraParams = {}, signal) {
    try {
        const response = await axiosInstance.get(API_ENDPOINTS.GET_COMPANY_CHAT, {
            headers: getAuthHeaders(),
            params: { session, [MIP_CHECK_INS_PARAM]: MIP_CHECK_INS_SOCKET, ...extraParams },
            signal,
        });

        return response?.data;
    } catch (error) {
        if (!signal?.aborted) console.error('Error saving chats in db api:', error);
        throw error;
    }
}
