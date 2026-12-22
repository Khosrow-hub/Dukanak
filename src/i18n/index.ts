import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fa from './fa.json'
import ps from './ps.json'

const en = {
  welcome: 'Welcome to Dukanak',
  shop: 'Shop',
  products: 'Products',
  out_of_stock: 'Out of stock',
  in_stock: 'In stock',
  no_products: 'No products added yet',
  no_image: 'No image',
  back: 'Back',
  city: 'City',
  description: 'Description',
  price: 'Price',
  afn: 'AFN',
  cart: 'Cart',
  empty_cart: 'Your cart is empty',
  checkout: 'Checkout',
  total: 'Total',
  go_to_checkout: 'Go to Checkout',
  name: 'Name',
  phone: 'Phone',
  address: 'Address',
  notes: 'Notes',
  payment: 'Payment',
  cash_on_delivery: 'Cash on delivery',
  wallet_transfer: 'Wallet transfer',
  place_order: 'Place Order',
  placing_order: 'Placing order...',
  order_placed: 'Order placed',
  order_number: 'Order number',
  back_to_shop: 'Back to shop',
  add_to_cart: 'Add to cart',
  cart_label: 'Cart',
  product_not_found: 'Product not found',
  dashboard: 'Dashboard',
  settings: 'Settings',
  sign_out: 'Sign out',
  add_product: 'Add Product',
  update_product: 'Update Product',
  cancel_edit: 'Cancel Edit',
  price_afn: 'Price AFN',
  category: 'Category',
  stock_quantity: 'Stock Quantity',
  photo: 'Photo',
  edit: 'Edit',
  delete: 'Delete',
  your_products: 'Your Products',
  no_products_yet: 'No products yet',
  stock: 'Stock',
  login: 'Login',
  register: 'Register',
  email: 'Email',
  password: 'Password',
  shop_name: 'Shop Name',
  local_name: 'Local Name',
  whatsapp_number: 'WhatsApp Number',
  wallet_number: 'Wallet Number',
  shop_link_slug: 'Shop Link Name',
  shop_link_hint: 'English letters, numbers and hyphens only. This becomes your shop web address.',
  copy_link: 'Copy Link',
  copied: 'Copied',
  share_on_whatsapp: 'Share on WhatsApp',
  create_shop: 'Create Shop',
  update_shop: 'Update Shop',
  orders: 'Orders',
  revenue: 'Revenue',
  new_orders: 'New orders',
  sales_last_7_days: 'Sales last 7 days',
  order_status: 'Order status',
  top_products: 'Top products',
  saving: 'Saving...',
  loading: 'Loading',
  view_shop: 'View Shop',
  shop_settings: 'Shop Settings',
  already_have_account: 'Already have an account?',
  no_account: 'Do not have an account?',
  login_here: 'Login here',
  register_here: 'Register here',
  create_your_shop: 'Create your shop',
  login_to_dukanak: 'Login to Dukanak',
  logging_in: 'Logging in...',
  creating_account: 'Creating account...',
  confirm_delete: 'Delete this product? This cannot be undone.',
  your_shop_link: 'Your shop link',
  will_be: 'will be',
  status_new: 'New',
  status_confirmed: 'Confirmed',
  status_delivered: 'Delivered',
  status_cancelled: 'Cancelled',
  day_mon: 'Mon',
  day_tue: 'Tue',
  day_wed: 'Wed',
  day_thu: 'Thu',
  day_fri: 'Fri',
  day_sat: 'Sat',
  day_sun: 'Sun',
  forgot_password: 'Forgot password?',
  reset_password: 'Reset password',
  send_reset_link: 'Send reset link',
  reset_link_sent: 'If this email exists, a reset link was sent.',
  new_password: 'New password',
  save_password: 'Save password',
  password_updated: 'Password updated',
  upgrade: 'Upgrade plan',
  current_plan: 'Current plan',
  plan_free: 'Free',
  plan_pro: 'Pro',
  plan_business: 'Business',
  plan_expires: 'Expires',
  no_expiry: 'No expiry',
  per_month: 'per month',
  pay_with_wallet: 'Pay with wallet',
  scan_qr: 'Scan this code or send the amount to the number below',
  payment_reference: 'Payment reference or note',
  submit_payment: 'Submit payment',
  payment_submitted: 'Payment submitted and waiting for approval',
  payment_history: 'Payment history',
  payment_status: 'Status',
  status_pending: 'Pending',
  status_approved: 'Approved',
  status_rejected: 'Rejected'
}

const setDirection = (lng: string) => {
  const dir = lng === 'en' ? 'ltr' : 'rtl'
  document.documentElement.setAttribute('dir', dir)
  document.documentElement.setAttribute('lang', lng)
}

i18n.on('languageChanged', setDirection)

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fa: { translation: fa },
      ps: { translation: ps }
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

setDirection(i18n.language)

export default i18n