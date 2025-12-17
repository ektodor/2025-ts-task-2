import type {
  TCouponParams,
  TDeleteCouponResponse,
  TGetCouponResponse,
  TPostCouponResponse,
  TPutCouponResponse,
} from '@/types/coupon'
import axios, { type AxiosResponse } from 'axios'

const BASE_URL = import.meta.env.VITE_BASE_URL
const API_PATH = import.meta.env.VITE_API_PATH
const couponApi = axios.create({
  baseURL: BASE_URL,
})
couponApi.interceptors.request.use(
  (request) => {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)hexToken\s*=\s*([^;]*).*$)|^.*$/, '$1')

    if (token) {
      request.headers['Authorization'] = token
    }

    return request
  },
  (error) => {
    return Promise.reject(error)
  },
)

couponApi.interceptors.response.use(
  (response) => {
    return Promise.resolve(response)
  },
  (error) => {
    return Promise.reject(error.response.data)
  },
)
// 取得所有優惠卷
export const apiGetCoupons = (page: number = 1): Promise<AxiosResponse<TGetCouponResponse>> => {
  return couponApi.get(`/v2/api/${API_PATH}/admin/coupons?page=${page}`)
}
// 新增優惠卷
export const apiPostCoupon = (
  coupon: TCouponParams,
): Promise<AxiosResponse<TPostCouponResponse>> => {
  return couponApi.post(`/v2/api/${API_PATH}/admin/coupon`, {
    data: coupon,
  })
}
// 刪除優惠卷
export const apiDeleteCoupon = (id: string): Promise<AxiosResponse<TDeleteCouponResponse>> => {
  return couponApi.delete(`/v2/api/${API_PATH}/admin/coupon/${id}`)
}
// 更新優惠卷
export const apiPutCoupon = (
  id: string,
  coupon: TCouponParams,
): Promise<AxiosResponse<TPutCouponResponse>> => {
  return couponApi.put(`/v2/api/${API_PATH}/admin/coupon/${id}`, {
    data: coupon,
  })
}
