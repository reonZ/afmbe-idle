export * from "./base";
export * from "./physical";
export * from "./armor";
export * from "./effect";
export * from "./quality";
export * from "./skill";
export * from "./weapon";

import { ItemDataModel, ItemSheetAFMBE } from "./base";
import { QualityDataModel, QualitySheetAFMBE } from "./quality";
import { SkillDataModel, SkillSheetAFMBE } from "./skill";

export const ITEM_CONFIG = [
    { type: "base", data: ItemDataModel, sheet: ItemSheetAFMBE },
    { type: "quality", data: QualityDataModel, sheet: QualitySheetAFMBE },
    { type: "skill", data: SkillDataModel, sheet: SkillSheetAFMBE },
];
