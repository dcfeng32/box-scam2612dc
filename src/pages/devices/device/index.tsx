import {useCallback} from "react";
import classnames from "classnames";

import {View, Image, Text} from "@tarojs/components";
import onlineIcon from '@/assets/online.png';
import boxBlue from "@/pages/device-detail/images/product.png";
import './index.less';

interface IProps {
  data: IDevice;
  product: IProduct;
  status: ICommonObj;
  onClick: (data: IDevice) => void;
  onControl: (did: string, attrs: ICommonObj) => void;
}

const Device = ({data, product, status, onClick, onControl}: IProps) => {

  const handleClick = useCallback(() => {
    onClick(data);
  }, [data, onClick]);


  return (
    <View className="device" onClick={handleClick}>
      <Image className="device-icon" src={boxBlue}/>
      <View className="device-content">
        <View className="device-content-top">
          <View className={classnames('device-name', {offline: 1})}>
            <Text style="font-size:16px;">{data.dename} </Text>
          </View>
        </View>
        <View className="device-content-bottom">
          {/*<Text>{data.mac} </Text>*/}
          <Image className="device-online" src={onlineIcon}/>
          <Text className="device-online-text"  style="font-size:11px;">已连接</Text>
          {/*<Text className="device-online-text"  style="font-size:11px;">{status ? '在线' : '待机'}</Text>*/}
        </View>
      </View>
    </View>
  )
}

export default Device;
