import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { getAccessToken } from "@/features/auth/utils/tokenStorage";
import type { ApiResponse } from "@/types/api";

type AccessTokenGetter = () => string | null | undefined;
type UnauthorizedHandler = (error: ApiClientError<unknown>) => void;

let accessTokenGetter: AccessTokenGetter = getAccessToken;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export class ApiClientError<TData = unknown> extends Error {
  status?: number;
  payload?: ApiResponse<TData>;
  cause?: AxiosError<ApiResponse<TData>>;

  constructor(
    message: string,
    status?: number,
    payload?: ApiResponse<TData>,
    cause?: AxiosError<ApiResponse<TData>>,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.payload = payload;
    this.cause = cause;
  }
}

export function setAccessTokenGetter(getter: AccessTokenGetter) {
  accessTokenGetter = getter;
}

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  headers: {
    Accept: "application/json",
  },
});

function isAuthMutationRequest(url?: string) {
  return url === "/auth/login" || url === "/auth/register";
}

axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = accessTokenGetter();

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const payload = error.response?.data;
    const message = payload?.message ?? "Yêu cầu không thành công.";
    const apiError = new ApiClientError(
      message,
      error.response?.status,
      payload,
      error,
    );

    if (
      apiError.status === 401 &&
      !isAuthMutationRequest(error.config?.url)
    ) {
      unauthorizedHandler?.(apiError);
    }

    return Promise.reject(apiError);
  },
);

export async function unwrapApiResponse<T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
) {
  const response = await request;
  return response.data.data;
}
