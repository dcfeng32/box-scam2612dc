import { FC, memo } from "react";
import { Image, View, Text } from "@tarojs/components";

import "./tipItem.less";

interface IProps {
  icon: string;
  text: string;
  key?: number | string | undefined;
}

const TipItem: FC<IProps> = memo(({ icon, text, key }) => (
  <View className="tipItem" key={key}>
    {icon && <Image className="tipItem-icon" src={icon} />}
    <Text className="tipItem-text">{text}</Text>
  </View>
));

export default TipItem;
