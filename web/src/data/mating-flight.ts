// Story 4.1: 婚飞日历数据加载入口（构建期 Zod 校验，schema 失败立即报错）
import rawData from './mating-flight.json';
import { matingFlightSchema, type MatingFlightEntry } from './schemas/mating-flight';

export const matingFlight: MatingFlightEntry[] = matingFlightSchema.parse(rawData);
