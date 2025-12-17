<script setup lang="ts">
import { apiPostCoupon, apiPutCoupon } from '@/api/coupon'
import type { TCoupon } from '@/types/coupon'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'
import { computed, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { useLoading } from 'vue-loading-overlay'

type TCouponModalProps = {
  coupon: TCoupon
}
const { coupon } = defineProps<TCouponModalProps>()
const newCoupon = ref<TCoupon>({ ...coupon })
const modalRef = useTemplateRef('modalRef')
let modal: Modal | null = null
const emit = defineEmits(['get-coupons'])
const $loading = useLoading()
async function saveCoupon() {
  const { code, id, due_date, is_enabled, percent, title } = newCoupon.value
  const timestamp = due_date
  if (code == '' || timestamp == 0 || percent <= 0 || title == '') {
    Swal.fire('請確認資料格式是否正確')
    return
  }
  if (id == '') {
    // 新增
    const loader = $loading.show()
    try {
      await apiPostCoupon({ code, due_date: timestamp, is_enabled, percent, title })
    } catch (error) {
      Swal.fire('無法新增優惠卷')
    } finally {
      loader.hide()
      Swal.fire('成功新增優惠卷')
      closeModal()
      emit('get-coupons')
    }
  } else {
    // 更新
    const loader = $loading.show()
    try {
      await apiPutCoupon(id, { code, due_date: timestamp, is_enabled, percent, title })
    } catch (error) {
      Swal.fire('無法更新優惠卷')
    } finally {
      loader.hide()
      Swal.fire('成功更新優惠卷')
      closeModal()
      emit('get-coupons')
    }
  }
}
onMounted(() => {
  if (modalRef.value) {
    modal = new Modal(modalRef.value)
  }
})

onUnmounted(() => {
  if (modal) {
    modal.dispose()
  }
})

const openModal = () => {
  if (modal) {
    modal.show()
  }
}

const closeModal = () => {
  if (modal) {
    modal.hide()
  }
}
watch(
  () => coupon,
  () => {
    newCoupon.value = { ...coupon }
  },
)
const timestampToDate = (timestamp: number) => {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}
const formatTime = computed(() => {
  const timestamp = newCoupon.value.due_date != 0 ? newCoupon.value.due_date * 1000 : null
  return timestamp ? timestampToDate(timestamp) : null
})
defineExpose({
  openModal,
  closeModal,
})
</script>
<template>
  <div
    ref="modalRef"
    class="modal fade"
    id="addNewCouponModal"
    tabindex="-1"
    aria-labelledby="addNewCouponModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content rounded-lg">
        <div class="modal-header">
          <h5 class="modal-title" id="addNewCouponModalLabel">
            {{ newCoupon.id === '' ? '新增優惠卷' : '編輯優惠卷' }}
          </h5>
          <button
            @click="closeModal"
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div class="row">
            <div class="col">
              <form>
                <div class="mb-3">
                  <label for="couponName" class="form-label">優惠卷名稱</label>
                  <input
                    v-model="newCoupon.title"
                    type="text"
                    class="form-control rounded-lg"
                    id="couponName"
                    autocomplete="off"
                  />
                </div>
                <div class="row">
                  <div class="col mb-3">
                    <label for="couponCode" class="form-label">折扣碼</label>
                    <input
                      v-model="newCoupon.code"
                      type="text"
                      class="form-control rounded-lg"
                      id="couponCode"
                    />
                  </div>
                  <div class="col mb-3">
                    <label for="couponPercent" class="form-label">折扣</label>
                    <input
                      v-model="newCoupon.percent"
                      type="number"
                      class="form-control rounded-lg"
                      id="couponPercent"
                      min="1"
                    />
                  </div>
                </div>
                <div class="row">
                  <div class="col mb-3">
                    <label for="couponDueDate" class="form-label">截止日期</label>

                    <input
                      @change="
                        (e: Event) => {
                          newCoupon.due_date =
                            new Date((e.target as HTMLInputElement).value).getTime() / 1000
                        }
                      "
                      :value="formatTime"
                      type="datetime-local"
                      class="form-control rounded-lg"
                      id="couponDueDate"
                      :min="timestampToDate(Date.now())"
                    />
                  </div>
                </div>
                <div class="mb-3 d-flex align-items-center">
                  <label class="form-label me-3 mb-0">啟用</label>
                  <div class="form-check form-switch">
                    <input
                      v-model="newCoupon.is_enabled"
                      class="form-check-input"
                      type="checkbox"
                      id="flexSwitchCouponEnable"
                      :true-value="1"
                      :false-value="0"
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeModal" type="button" class="btn btn-outline-secondary rounded-lg">
            取消
          </button>
          <button @click="saveCoupon" type="button" class="btn btn-dark rounded-lg">儲存</button>
        </div>
      </div>
    </div>
  </div>
</template>
