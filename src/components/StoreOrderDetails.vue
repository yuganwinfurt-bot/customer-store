<script setup>
import { orderStatusLabel } from "@/utils/afterSale";
defineProps({ modelValue: Boolean, order: Object });
defineEmits(["update:modelValue"]);
</script>
<template>
  <el-dialog
    :model-value="modelValue"
    title="订单详情"
    class="store-consumer-dialog"
    width="min(640px,94vw)"
    @update:model-value="$emit('update:modelValue', $event)"
    ><section v-if="order" class="store-order-detail">
      <header>
        <strong>{{ order.order_no }}</strong
        ><span>{{ orderStatusLabel(order) }}</span>
      </header>
      <router-link
        :to="`/products/${order.product_id}`"
        class="store-order-detail-product"
        ><StoreImage compact :src="order.image_url" />
        <div>
          <h3>{{ order.product_name }}</h3>
          <p>
            {{ order.variant_name || "默认规格" }} · 数量 {{ order.quantity }}
          </p>
        </div></router-link
      >
      <dl>
        <div>
          <dt>下单时间</dt>
          <dd>{{ order.create_time }}</dd>
        </div>
        <div>
          <dt>收货信息</dt>
          <dd>{{ order.shipping_address || "未提供" }}</dd>
        </div>
        <div>
          <dt>运费</dt>
          <dd>¥{{ Number(order.shipping_fee || 0).toFixed(2) }}</dd>
        </div>
        <div>
          <dt>优惠</dt>
          <dd>¥{{ Number(order.discount || 0).toFixed(2) }}</dd>
        </div>
        <div>
          <dt>订单金额</dt>
          <dd class="store-order-detail-amount">
            ¥{{ Number(order.total_price || 0).toFixed(2) }}
          </dd>
        </div>
        <div v-if="order.tracking_no">
          <dt>物流单号</dt>
          <dd>{{ order.tracking_no }}</dd>
        </div>
        <div v-if="order.payment_deadline_at && order.status === 'unpaid'">
          <dt>付款截止</dt>
          <dd>{{ order.payment_deadline_at }}</dd>
        </div>
      </dl>
    </section>
    <template #footer
      ><el-button @click="$emit('update:modelValue', false)"
        >关闭</el-button
      ></template
    ></el-dialog
  >
</template>
