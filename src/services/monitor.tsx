import { getEndReportData, getStartReportData } from "@/utils/monitor";
import productConfig from '../config/product_ext.json';
import { openApiRequest } from "./open-api";

const pk = productConfig.product_list[0].productKey

export async function reportStartConfigWifiEvent(monitorTarget: any, eventID: string) {
  const startData = getStartReportData(monitorTarget, eventID);

  const res = await openApiRequest({
    url: `/v2/products/${pk}/devices/dist-net`, 
    method: "POST",
    data: startData,
  })
  console.log('resresres', res)
  if(res.statusCode === 201){
    console.log("===已上报开始配网事件===",pk,startData);
  } else {
    console.log("===上报配网事件失败===",pk,startData);
  }
}

export async function reportStopConfigWifiEvent({
  devices,
  paasRes,
  saasRes,
  sdkRes,
  eventID,
}: {
  devices: IDevice[];
  paasRes: any;
  saasRes: any;
  sdkRes: any;
  eventID: string
}) {
  const endData = getEndReportData(devices, paasRes, saasRes, sdkRes, eventID);

  const res = await openApiRequest({
    url: `/v2/products/${pk}/devices/dist-net`,
    method: "POST",
    data: endData,
  })
  console.log('resresres', res)
  if(res.statusCode === 201){
    console.log("===已成功上报结束配网事件===",pk,endData);
  }else{
    console.log("===上报结束配网事件失败===",pk,endData);
  }
}