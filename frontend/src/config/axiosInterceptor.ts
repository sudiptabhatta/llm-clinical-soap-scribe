import { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import nodeInstance from "./nodeAxiosInstance";
import fastapiInstance from "./fastapiAxiosInstance";

// Shared request interceptor with proper types
const attachTokenInterceptor = (instance: AxiosInstance): void => {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
};

// Apply to both instances
attachTokenInterceptor(nodeInstance);
attachTokenInterceptor(fastapiInstance);

export { nodeInstance, fastapiInstance };
