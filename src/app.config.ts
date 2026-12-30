export default {
  pages: [
    'pages/devices/index',
    'pages/index-me/index-me',
    'pages/index-me/package/package',
    'pages/index-me/packrecord/packdetail/packdetail',
    'pages/index-me/package/smpack/smpack',
    'pages/index-me/package/serverpro/serverpro',
    'pages/index-me/package/phonepack/phonepack',
    'pages/index-me/callmus/callmus',
    'pages/index-me/messset/messset',
    'pages/index-me/packrecord/packrecord',
    'pages/index-me/question/question',
    'pages/index-me/question/adddevice/adddevice',
    'pages/index-me/question/guidance/guidance',
    'pages/index-me/question/setmessage/setmessage',
    'pages/index-me/question/sother/sother',
    'pages/index/index',
    'pages/login/index',
    'pages/login/subscribes',
    'pages/device-detail/index',
    'pages/device-detail/setting',
    'pages/device-detail/bind-phone/bind-phone',
    'pages/device-detail/travel-mode/travel-mode',
    'pages/device-detail/switchname/psw',
    'pages/device-detail/switchname/finger',
    'pages/device-detail/switchname/face',
    'pages/device-detail/switchname/palm',
    'pages/device-detail/switchname/nfc',
    'pages/device-detail/bind-phone/bind-smphone',
    'pages/device-detail/dpointswitch/dpointswitch',
    'pages/device-detail/position/position',
    'pages/device-detail/share',
    'pages/device-detail/share-receive',
    'pages/recode/recode',
    'pages/set-router/set-router',
    'pages/device-info/device-info'
  ],
  "tabBar": {
    "selectedColor": "#2e61f5",
    "list": [{
      "pagePath": "pages/devices/index",
      "text": "设备",
      "iconPath": "pages/device-detail/images/d0.png",
      "selectedIconPath": "pages/device-detail/images/d1.png"
    },
      {
        "pagePath": "pages/index-me/index-me",
        "text": "我的",
        "iconPath": "pages/device-detail/images/me0.png",
        "selectedIconPath": "pages/device-detail/images/me1.png"
      }
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'WeChat',
    navigationBarTextStyle: 'black',
    __usePrivacyCheck__: 'true'
  },
  permission: {
    "scope.userLocation": {
      "desc": "你的位置信息将用于小程序位置"
    }
  }
}
