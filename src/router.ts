import { createRouter, createWebHashHistory, type Router, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/library',
  },
  {
    path: '/library',
    component: () => import('@/views/HomePage.vue'),
  },
  {
    path: '/library/icons',
    component: () => import('@/views/IconLibrary.vue'),
  },
  {
    path: '/library/images',
    component: () => import('@/views/ImageLibrary.vue'),
  },
  {
    path: '/library/components',
    component: () => import('@/views/components/ComponentLayout.vue'),
    redirect: '/library/components/button',
    children: [
      {
        path: 'button',
        component: () => import('@/views/components/button/ButtonPage.vue'),
      },
      {
        path: 'input-select',
        component: () => import('@/views/components/input-select/InputSelectPage.vue'),
      },
      {
        path: 'search-select',
        component: () => import('@/views/components/search-select/SearchSelectPage.vue'),
      },
      {
        path: 'message',
        component: () => import('@/views/components/message/MessagePage.vue'),
      },
      {
        path: 'switch',
        component: () => import('@/views/components/switch/SwitchPage.vue'),
      },
      {
        path: 'dropdown-button',
        component: () => import('@/views/components/dropdown-button/DropdownButtonPage.vue'),
      },
      {
        path: 'segmented',
        component: () => import('@/views/components/segmented/SegmentedPage.vue'),
      },
      {
        path: 'modal',
        component: () => import('@/views/components/modal/ModalPage.vue'),
      },
      {
        path: 'input',
        component: () => import('@/views/components/input/InputPage.vue'),
      },
      {
        path: 'radio',
        component: () => import('@/views/components/radio/RadioPage.vue'),
      },
      {
        path: 'checkbox',
        component: () => import('@/views/components/checkbox/CheckboxPage.vue'),
      },
      {
        path: 'table',
        component: () => import('@/views/components/table/TablePage.vue'),
      },
      {
        path: 'tooltip',
        component: () => import('@/views/components/tooltip/TooltipPage.vue'),
      },
      {
        path: 'date-range-picker',
        component: () => import('@/views/components/date-range-picker/DateRangePickerPage.vue'),
      },
      {
        path: 'pagination',
        component: () => import('@/views/components/pagination/PaginationPage.vue'),
      },
    ],
  },
  {
    path: '/library/colors',
    component: () => import('@/views/ColorLibrary.vue'),
  },
  {
    path: '/library/workflow',
    component: () => import('@/views/WorkflowLibrary.vue'),
  },
]

const router: Router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
