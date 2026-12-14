export function rangePercent(value,min=0,max=100){const v=Number(value),a=Number(min),b=Number(max);if(![v,a,b].every(Number.isFinite)||b<=a)return 0;return Math.min(100,Math.max(0,(v-a)/(b-a)*100))}
