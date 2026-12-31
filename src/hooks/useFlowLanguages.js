import { useQuery } from "@tanstack/react-query"
import { API_ENDPOINTS } from "../constants/urls"
import { getFlowLanguagesApi } from "../api/endpoints/flow"
import { languageList, languageValueMap } from "../pages/ShikshalokamVoiceChat/enum"
import { env } from "utils/env"

/**
 * Fetches the configured languages for the active flow and maps them to
 * `{ value, label }` options, falling back to `languageList` when no flow
 * configuration is available.
 */
export const useFlowLanguages = () => {
  const flowName = env.FLOW_NAME()

  const query = useQuery({
    queryKey: [API_ENDPOINTS.FLOW_LANGUAGES, flowName],
    queryFn: () => getFlowLanguagesApi(flowName),
    retry: false,
    enabled: !!flowName,
  })

  const availableLanguages = query.data
    ? query.data.languages.map(lang => ({
        value: lang,
        label: languageValueMap[lang] || lang,
      }))
    : languageList

  return {
    ...query,
    availableLanguages,
  }
}
