import {FC, memo} from "react";
import {View, Text} from "@tarojs/components";

import "./device-detail-item.less";

interface IProps {
  disabled?: boolean;
  values: any[];
  value: number;
  onClick?: any;
}

const SelectMode: FC<IProps> = memo(({disabled = false, values, value, onClick}) => (
  <View className="device-model-view">
    {values.map((item) => {
      const {value: itemValue, label} = item;
      const active = itemValue === value && !disabled;
      return <View className="device-model-view-item"
                   style={active ? {backgroundColor: '#489efb', color: '#fff'} : {}}
                   onClick={disabled ? null : () => {
                     onClick(item)
                   }}
      >
        <Text>{label}</Text>
      </View>
    })}
  </View>
));

export default SelectMode;
