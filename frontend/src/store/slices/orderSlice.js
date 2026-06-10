import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  orderCreate: {
    order: null,
    loading: false,
    success: false,
    error: null,
    clientSecret: null,
  },
  orderDetails: {
    order: null,
    loading: true,
    error: null,
  },
  orderPay: {
    loading: false,
    success: false,
    error: null,
  },
  orderDeliver: {
    loading: false,
    success: false,
    error: null,
  },
  myOrders: {
    orders: [],
    loading: false,
    error: null,
  },
  allOrders: {
    orders: [],
    loading: false,
    error: null,
  },
  adminStats: {
    stats: null,
    loading: false,
    error: null,
  },
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    // Order Create Actions
    orderCreateRequest: (state) => {
      state.orderCreate.loading = true;
      state.orderCreate.success = false;
      state.orderCreate.error = null;
      state.orderCreate.clientSecret = null;
    },
    orderCreateSuccess: (state, action) => {
      state.orderCreate.loading = false;
      state.orderCreate.success = true;
      state.orderCreate.order = action.payload.order;
      state.orderCreate.clientSecret = action.payload.clientSecret;
    },
    orderCreateFail: (state, action) => {
      state.orderCreate.loading = false;
      state.orderCreate.error = action.payload;
    },
    orderCreateReset: (state) => {
      state.orderCreate.order = null;
      state.orderCreate.success = false;
      state.orderCreate.error = null;
      state.orderCreate.clientSecret = null;
    },

    // Order Details Actions
    orderDetailsRequest: (state) => {
      state.orderDetails.loading = true;
      state.orderDetails.error = null;
    },
    orderDetailsSuccess: (state, action) => {
      state.orderDetails.loading = false;
      state.orderDetails.order = action.payload;
    },
    orderDetailsFail: (state, action) => {
      state.orderDetails.loading = false;
      state.orderDetails.error = action.payload;
    },
    orderDetailsReset: (state) => {
      state.orderDetails.order = null;
      state.orderDetails.loading = true;
      state.orderDetails.error = null;
    },

    // Order Pay Actions
    orderPayRequest: (state) => {
      state.orderPay.loading = true;
      state.orderPay.success = false;
      state.orderPay.error = null;
    },
    orderPaySuccess: (state) => {
      state.orderPay.loading = false;
      state.orderPay.success = true;
    },
    orderPayFail: (state, action) => {
      state.orderPay.loading = false;
      state.orderPay.error = action.payload;
    },
    orderPayReset: (state) => {
      state.orderPay.loading = false;
      state.orderPay.success = false;
      state.orderPay.error = null;
    },

    // Order Deliver Actions
    orderDeliverRequest: (state) => {
      state.orderDeliver.loading = true;
      state.orderDeliver.success = false;
      state.orderDeliver.error = null;
    },
    orderDeliverSuccess: (state) => {
      state.orderDeliver.loading = false;
      state.orderDeliver.success = true;
    },
    orderDeliverFail: (state, action) => {
      state.orderDeliver.loading = false;
      state.orderDeliver.error = action.payload;
    },
    orderDeliverReset: (state) => {
      state.orderDeliver.loading = false;
      state.orderDeliver.success = false;
      state.orderDeliver.error = null;
    },

    // User Order History Actions
    myOrdersRequest: (state) => {
      state.myOrders.loading = true;
      state.myOrders.error = null;
    },
    myOrdersSuccess: (state, action) => {
      state.myOrders.loading = false;
      state.myOrders.orders = action.payload;
    },
    myOrdersFail: (state, action) => {
      state.myOrders.loading = false;
      state.myOrders.error = action.payload;
    },

    // Admin Orders List Actions
    allOrdersRequest: (state) => {
      state.allOrders.loading = true;
      state.allOrders.error = null;
    },
    allOrdersSuccess: (state, action) => {
      state.allOrders.loading = false;
      state.allOrders.orders = action.payload;
    },
    allOrdersFail: (state, action) => {
      state.allOrders.loading = false;
      state.allOrders.error = action.payload;
    },

    // Admin Analytics Actions
    adminStatsRequest: (state) => {
      state.adminStats.loading = true;
      state.adminStats.error = null;
    },
    adminStatsSuccess: (state, action) => {
      state.adminStats.loading = false;
      state.adminStats.stats = action.payload;
    },
    adminStatsFail: (state, action) => {
      state.adminStats.loading = false;
      state.adminStats.error = action.payload;
    },
  },
});

export const {
  orderCreateRequest,
  orderCreateSuccess,
  orderCreateFail,
  orderCreateReset,
  orderDetailsRequest,
  orderDetailsSuccess,
  orderDetailsFail,
  orderDetailsReset,
  orderPayRequest,
  orderPaySuccess,
  orderPayFail,
  orderPayReset,
  orderDeliverRequest,
  orderDeliverSuccess,
  orderDeliverFail,
  orderDeliverReset,
  myOrdersRequest,
  myOrdersSuccess,
  myOrdersFail,
  allOrdersRequest,
  allOrdersSuccess,
  allOrdersFail,
  adminStatsRequest,
  adminStatsSuccess,
  adminStatsFail,
} = orderSlice.actions;

export default orderSlice.reducer;
