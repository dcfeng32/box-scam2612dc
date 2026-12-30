import { View, Image, Text, Button } from "@tarojs/components";

import noDeviceImg from './images/no_device.png';

import "./index.less";

interface IProps {
  onClick: () => void;
}

const NoDevice = ({ onClick }: IProps) => (
  <View className="no-device">
    <Image className="no-device-img" src={noDeviceImg} />
    <Text className="no-device-text">即刻开启你的智慧家庭生活</Text>
    {/*<Button className="no-device-btn radius" type="primary" onClick={onClick}>+ 添加设备</Button>*/}
    {/*<Button className="no-device-btn radius" type="primary" onClick={onClick}>+ 添加设备</Button>*/}
  </View>
);

export default NoDevice;
