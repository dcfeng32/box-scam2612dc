import productConfig from './product_ext.json'

function memo(fn: Function) {
  const cache = {};
  return function () {

  }
}

export function getDeviceName(device: IDevice) {
  if (device.dev_alias) {
    return device.dev_alias
  } else {
    const product = productConfig.product_list.find(p => p.productKey === device.productKey)
    if (product) {
      const macPerix = device.mac.substring(device.mac.length, device.mac.length)
      return `${product.name} ${macPerix}`
    }
  }
  return ''
}
