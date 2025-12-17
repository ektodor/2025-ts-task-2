<script setup lang="ts">
import { apiDeleteCoupon, apiGetCoupons } from '@/api/coupon'
import CouponModal from '@/components/couponModal.vue'

import type { TCoupon, TPagination } from '@/types/coupon'
import Swal from 'sweetalert2'
import { onMounted, ref, useTemplateRef } from 'vue'
import { useLoading } from 'vue-loading-overlay'

const coupons = ref<TCoupon[]>([])
const tempCoupon = ref<TCoupon>({
  id: '',
  num: 0,
  code: '',
  due_date: 0,
  is_enabled: 0,
  percent: 1,
  title: '',
})
const pagination = ref<TPagination>({
  total_pages: 0,
  current_page: 0,
  has_pre: false,
  has_next: false,
  category: '',
})
const currentPage = ref<string>('1')
const couponModalRef = useTemplateRef<InstanceType<typeof CouponModal>>('couponModalRef')
const isCreateCoupon = ref<boolean>(false)
const $loading = useLoading()
async function getCoupons() {
  const loader = $loading.show()
  try {
    const res = await apiGetCoupons()
    coupons.value = [...res.data.coupons]
    pagination.value = { ...res.data.pagination }
  } catch (error) {
    Swal.fire('無法取得優惠卷清單')
  } finally {
    loader.hide()
  }
}
async function deleteCoupon(id: string) {
  const loader = $loading.show()
  try {
    await apiDeleteCoupon(id)
    Swal.fire('成功刪除優惠卷')
    getCoupons()
  } catch (error) {
    Swal.fire('無法刪除優惠卷')
  } finally {
    loader.hide()
  }
}
const openModal = (coupon: TCoupon | null = null) => {
  if (coupon) {
    isCreateCoupon.value = false
    tempCoupon.value = { ...coupon }
  } else {
    isCreateCoupon.value = true
    // 使用新增按鈕時清空 temp 資料。（點擊編輯後，點擊新增會有編輯的資料）
    tempCoupon.value = {
      id: '',
      num: 0,
      code: '',
      due_date: 0,
      is_enabled: 0,
      percent: 1,
      title: '',
    }
  }
  couponModalRef.value?.openModal()
}
onMounted(() => {
  getCoupons()
})
</script>
<template>
  <div class="d-flex justify-content-end align-items-center mb-4">
    <button @click="openModal(null)" type="button" class="btn btn-dark rounded-lg px-4 py-2">
      <i class="fas fa-plus me-2"></i>新增優惠卷
    </button>
  </div>
  <div class="card shadow-sm rounded-lg flex-grow-1">
    <div class="card-body p-4">
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr>
              <th scope="col">優惠卷名稱</th>
              <th scope="col">折扣碼</th>
              <th scope="col">折扣</th>
              <th scope="col">截止日期</th>
              <th scope="col" class="text-center">啟用</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="coupon in coupons" :key="coupon.id">
              <td>{{ coupon.title }}</td>
              <td>{{ coupon.code }}</td>
              <td>{{ coupon.percent }}%</td>
              <td>{{ new Date(coupon.due_date * 1000).toLocaleString() }}</td>
              <td class="text-center">
                <div
                  class="form-check form-switch d-flex justify-content-center align-items-center"
                >
                  <input
                    readonly
                    class="form-check-input"
                    style="pointer-events: none"
                    type="checkbox"
                    id="flexSwitchCheckDefault1"
                    :checked="Boolean(coupon.is_enabled)"
                  />
                </div>
              </td>
              <td class="text-nowrap">
                <button
                  @click="openModal(coupon)"
                  type="button"
                  class="btn btn-sm btn-outline-dark rounded-lg me-2"
                >
                  編輯
                </button>
                <button
                  @click="
                    () => {
                      Swal.fire({
                        title: '確定要刪除此優惠卷？',
                        showCancelButton: true,
                        confirmButtonText: '確定',
                      }).then((result) => {
                        if (result.isConfirmed) {
                          deleteCoupon(coupon.id)
                        }
                      })
                    }
                  "
                  type="button"
                  class="btn btn-sm btn-outline-danger rounded-lg"
                >
                  刪除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav class="d-flex justify-content-center mt-4">
        <ul class="pagination">
          <li class="page-item">
            <button
              @click="currentPage = String(Number(currentPage) - 1)"
              :disabled="!pagination?.has_pre"
              type="button"
              class="page-link"
              :class="{ disabled: !pagination?.has_pre }"
              aria-label="Previous"
            >
              <span aria-hidden="true">&laquo;</span>
            </button>
          </li>
          <li :key="pageNum" v-for="pageNum in pagination?.total_pages" class="page-item">
            <button
              @click="currentPage = pageNum.toString()"
              :disabled="currentPage === pageNum.toString()"
              type="button"
              class="page-link"
              :class="{ active: currentPage === pageNum.toString() }"
            >
              {{ pageNum }}
            </button>
          </li>
          <li class="page-item">
            <button
              @click="currentPage = String(Number(currentPage) + 1)"
              :disabled="!pagination?.has_next"
              class="page-link"
              :class="{ disabled: !pagination?.has_next }"
              type="button"
              aria-label="Next"
            >
              <span aria-hidden="true">&raquo;</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </div>

  <CouponModal ref="couponModalRef" :coupon="tempCoupon" @get-coupons="getCoupons" />
</template>
<style lang="scss" scoped></style>
