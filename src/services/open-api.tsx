import Taro from '@tarojs/taro';

import appConfig from '@/config/template_ext.json';
import {getToken} from '@/models/auth';
import {getOpenAPIHost} from "./common";


export const openApiRequest = async <T, U = any>(options: Taro.request.Option<U>) => {
  const aepApiHost = getOpenAPIHost();
  const token = getToken();
  const {header = {}} = options;
  header['X-Gizwits-Application-Id'] = appConfig.gizwits.appID;
  if (token) {
    header['X-Gizwits-User-token'] = token;
  }
  return Taro.request<T>({
    ...options,
    url: `${aepApiHost}${options.url}`,
    header
  });
}

export function getDeviceList(limit: number, skip: number) {
  return openApiRequest<{ devices: IDevice[] }>({
    url: `/app/bindings?show_disabled=0&skip=${skip}&limit=${limit}`,
    method: 'GET',
    dataType: 'json'
  });
}


export async function getAllDeviceList(limit: number = 20, skip: number = 0, cached: IDevice[] = []): Promise<IDevice[]> {
  const res = await getDeviceList(limit, skip)
  console.log("open api ,getAllDeviceList")
  if (res.statusCode !== 200) {
    return [];
  }
  const {devices} = res.data;
  Array.prototype.push.apply(cached, devices);
  if (devices.length === limit) {
    return await getAllDeviceList(limit, limit + skip, cached);
  }
  return cached;
}

export function updateDeviceInfo(did, dev_alias) {
  return openApiRequest<IDevice>({
    url: `/app/bindings/${did}`,
    method: 'PUT',
    dataType: 'json',
    data: {dev_alias},
  });
}



export function unbindDevice(did) {
  return openApiRequest<{ failed: string[], success: string[] }>({
    url: '/app/bindings',
    method: 'DELETE',
    dataType: 'json',
    data: {devices: [{did}]},
  });
}
