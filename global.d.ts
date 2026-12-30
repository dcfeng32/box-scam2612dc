declare module '*.png';
declare module '*.gif';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.svg';
declare module '*.css';
declare module '*.less';
declare module '*.scss';
declare module '*.sass';
declare module '*.styl';

declare namespace NodeJS {
  interface ProcessEnv {
    TARO_ENV: 'weapp' | 'swan' | 'alipay' | 'h5' | 'rn' | 'tt' | 'quickapp' | 'qq' | 'jd'
  }
}

interface ICommonObj {
  [key: string]: any
}

interface IAction<T> {
  type: string;
  payload?: T;
}

interface IAuth {
  createdAt: number;
  expiredAt: number;
  openid: string;
  session_key: string;
  token: string;
  uid: string;
  unionid: string;
  userId: number;
}

interface IResponse<T> {
  code: string;
  data: T;
  error: boolean;
  message: string;
}

interface IGuide {
  title: string;
  icon: string;
  desc: string;
}

interface IDevice {
  online: string;
  dename: string;
  wxopenid: string;
  product_key: string;
  did: string;
  mac: string;
  is_online?: boolean;
  dev_alias?: string;
  remark?: string;
  is_disabled?: boolean;
}

interface IProduct {
  name: string;
  productKey: string;
  productSecret: string;
  icon: string;
  powerAttr?: string;
}

