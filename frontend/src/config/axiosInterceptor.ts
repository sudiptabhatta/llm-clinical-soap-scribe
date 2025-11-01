import axiosInstance from "./axiosInstance";

axiosInstance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`; // set in header 
      }
      return config;
    },
    (error) => Promise.reject(error)
);

export default axiosInstance;
