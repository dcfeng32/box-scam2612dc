import { useCallback, useEffect, useState } from "react";
import classnames from "classnames";
import { View, Text, Input, Button } from "@tarojs/components"

import './index.less';

interface IProps {
  show: boolean;
  title: string;
  value: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
}

const InputModal = ({ show, title, value, onClose, onConfirm }: IProps) => {

  const [input, setInput] = useState('');
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    if (show) {
      setInput(value);
      setTimeout(() => {
        setFocus(true);
      }, 80);
    } else {
      setFocus(false);
    }
  }, [show, value]);

  const handleInput = useCallback((e) => {
    setInput(e.detail.value);
  }, []);

  const handleConfirm = useCallback(() => {
    onConfirm(input);
  }, [input, onConfirm]);

  return (
    <View className={classnames('modal', { show })}>
      <View className="input-modal">
        <View className="input-modal-header">
          <Text>{title}</Text>
        </View>
        <View className="input-modal-content">
          <Input
            focus={focus}
            value={input}
            cursorSpacing={100}
            onInput={handleInput}
          />
        </View>
        <View className="input-modal-bottom">
          <Button className="input-modal-button" plain onClick={onClose}>取消</Button>
          <Button className="input-modal-button confirm" plain onClick={handleConfirm}>确定</Button>
        </View>
      </View>
    </View>
  )
}

export default InputModal;
