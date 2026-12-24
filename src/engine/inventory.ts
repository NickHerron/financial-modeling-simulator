import { DAYS_PER_MONTH } from './defaults.ts'
import { grow } from './math.ts'

export interface InventoryMonthInput {
  monthIndex: number
  volume: number
  unitMaterialCost: number
  materialInflationRate: number
  inventoryDays: number
  beginningUnits: number
  beginningValue: number
}

export interface InventoryMonthResult {
  unitMaterialCost: number
  targetEndingUnits: number
  purchasesUnits: number
  purchasesCost: number
  availableUnits: number
  availableValue: number
  averageUnitCost: number
  cogs: number
  endingUnits: number
  endingValue: number
  forcedPurchaseToCoverSales: boolean
}

export function materialCostForMonth(
  unitMaterialCost: number,
  inflationRate: number,
  monthIndex: number,
): number {
  return grow(unitMaterialCost, inflationRate, monthIndex)
}

export function inventoryForMonth(input: InventoryMonthInput): InventoryMonthResult {
  const unitMaterialCost = materialCostForMonth(
    input.unitMaterialCost,
    input.materialInflationRate,
    input.monthIndex,
  )
  const targetEndingUnits = input.volume * (input.inventoryDays / DAYS_PER_MONTH)
  const unitsNeeded = input.volume + targetEndingUnits
  const forcedPurchaseToCoverSales = input.beginningUnits < input.volume
  const purchasesUnits = Math.max(0, unitsNeeded - input.beginningUnits)
  const purchasesCost = purchasesUnits * unitMaterialCost
  const availableUnits = input.beginningUnits + purchasesUnits
  const availableValue = input.beginningValue + purchasesCost
  const averageUnitCost = availableUnits === 0 ? 0 : availableValue / availableUnits
  const soldUnits = Math.min(input.volume, availableUnits)
  const cogs = soldUnits * averageUnitCost
  const endingUnits = availableUnits - soldUnits
  const endingValue = availableValue - cogs

  return {
    unitMaterialCost,
    targetEndingUnits,
    purchasesUnits,
    purchasesCost,
    availableUnits,
    availableValue,
    averageUnitCost,
    cogs,
    endingUnits,
    endingValue,
    forcedPurchaseToCoverSales,
  }
}
