type TMessageResponse = {
  success: boolean
  message: string
}

export type TGetCouponResponse = {
  success: boolean
  coupons: TCoupon[]
  pagination: TPagination
  messages: unknown[]
}

export type TDeleteCouponResponse = TMessageResponse
export type TPostCouponResponse = TMessageResponse
export type TPutCouponResponse = TMessageResponse
export type TCoupon = {
  code: string
  due_date: number
  id: string
  is_enabled: 0 | 1
  percent: number
  title: string
  num: number
}

export type TPagination = {
  total_pages: number
  current_page: number
  has_pre: boolean
  has_next: boolean
  category: string
}

export type TCouponParams = Omit<TCoupon, 'id' | 'num'>
