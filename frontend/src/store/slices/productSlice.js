import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  productList: {
    products: [],
    page: 1,
    pages: 1,
    categories: [],
    loading: false,
    error: null,
  },
  productDetails: {
    product: { reviews: [] },
    loading: false,
    error: null,
  },
  wishlist: {
    items: [],
    loading: false,
    error: null,
  },
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Product List Actions
    productListRequest: (state) => {
      state.productList.loading = true;
      state.productList.error = null;
    },
    productListSuccess: (state, action) => {
      state.productList.loading = false;
      state.productList.products = action.payload.products;
      state.productList.page = action.payload.page;
      state.productList.pages = action.payload.pages;
      state.productList.categories = action.payload.categories;
    },
    productListFail: (state, action) => {
      state.productList.loading = false;
      state.productList.error = action.payload;
    },

    // Product Details Actions
    productDetailsRequest: (state) => {
      state.productDetails.loading = true;
      state.productDetails.error = null;
    },
    productDetailsSuccess: (state, action) => {
      state.productDetails.loading = false;
      state.productDetails.product = action.payload;
    },
    productDetailsFail: (state, action) => {
      state.productDetails.loading = false;
      state.productDetails.error = action.payload;
    },
    productDetailsReset: (state) => {
      state.productDetails.product = { reviews: [] };
    },

    // Wishlist Actions
    wishlistRequest: (state) => {
      state.wishlist.loading = true;
      state.wishlist.error = null;
    },
    wishlistSuccess: (state, action) => {
      state.wishlist.loading = false;
      state.wishlist.items = action.payload;
    },
    wishlistFail: (state, action) => {
      state.wishlist.loading = false;
      state.wishlist.error = action.payload;
    },
  },
});

export const {
  productListRequest,
  productListSuccess,
  productListFail,
  productDetailsRequest,
  productDetailsSuccess,
  productDetailsFail,
  productDetailsReset,
  wishlistRequest,
  wishlistSuccess,
  wishlistFail,
} = productSlice.actions;

export default productSlice.reducer;
