import {FC, useCallback, useEffect, useState, memo, useRef} from "react";
import {Text} from "@tarojs/components"
import {sleep} from "@/utils";

import DeviceDetailItem from "./device-detail-item"

import timeIcon from "../images/time.png";
import timeOfflineIcon from "../images/time_offline.png";

interface IProps {
  power: boolean;
  online: boolean;
  value: number;
}

const HOUR = 60 * 60;
const MINUTE = 60;

function formatNumber(value) {
  return `${value < 10 ? '0' : ''}${value}`;
}

const Countdown: FC<IProps> = memo(({power, value, online}: IProps) => {
  const [localCountdown, setLocalCountdown] = useState(0);
  const timer = useRef<any>();

  useEffect(() => {
    setLocalCountdown(value);
    timer.current && clearTimeout(timer.current);
  }, [value]);

  useEffect(() => {
    if (online && localCountdown > 0) {
      timer.current = setTimeout(() => {
        setLocalCountdown(localCountdown - 1);
      }, 1000);
    }
  }, [localCountdown, online]);

  // 显示设置时间后 会打印打次数据 一个现在的值 一个新设置的值
  const getCountDownText = useCallback(() => {
    // const second = localCountdown % MINUTE;
    // const hour = Math.floor((localCountdown - second) / HOUR);
    // const minute = Math.floor((localCountdown - second - (hour * HOUR)) / MINUTE);

    if ('time_level00' === localCountdown.toString()) {
      return '时间关';
    }
    if ('time_level05' === localCountdown.toString()) {
      return '0.5h';
    }
    if ('time_level10' === localCountdown.toString()) {
      return '1h';
    }
    if ('time_level15' === localCountdown.toString()) {
      return '1.5h';
    }
    if ('time_level20' === localCountdown.toString()) {
      return '2h';
    }
    if ('time_level25' === localCountdown.toString()) {
      return '2.5h';
    }
    if ('time_level30' === localCountdown.toString()) {
      return '3h';
    }
    if ('time_level35' === localCountdown.toString()) {
      return '3.5h';
    }
    if ('time_level40' === localCountdown.toString()) {
      return '4h';
    }
    return '无';

    // return `${hour}:${formatNumber(minute)}:${formatNumber(second)} 后${power ? '关闭' : '打开'}`;

  }, [localCountdown, power]);

  return (
    <DeviceDetailItem
      icon={online && power ? timeIcon : timeOfflineIcon}
      name="定时"
      arrow
      gray={!online || !power}
    >
      <Text>{getCountDownText()}</Text>
    </DeviceDetailItem>
  )
});

export default Countdown;
