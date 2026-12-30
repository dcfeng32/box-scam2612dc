export const fanSpeedOptions = [
  {value: 0, label: '关'},
  {value: 1, label: '12小时'},
  {value: 2, label: '24小时'}
]

export const fanSpeedMap = fanSpeedOptions.reduce((res, o) => ({...res, [o.value]: o.label, [o.label]: o.value}), {});

export const countdownOptions = [
  {value: 0, label: '关'},
  {value: 1, label: '0.5h'},
  {value: 2, label: '1h'},
  {value: 3, label: '1.5h'},
  {value: 4, label: '2h'},
  {value: 5, label: '2.5h'},
  {value: 6, label: '3h'},
  {value: 7, label: '3.5h'},
  {value: 8, label: '4h'},
]

