import { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type {
    CreatureSheetConfiguration,
    CreatureSheetPart,
    CreatureSheetRenderContext,
    CreatureSheetRenderOptions,
} from "actor";

type CharacterSheetPart = CreatureSheetPart | "qualities" | "skills";

type CharacterSheetQuality = {
    id: string;
    level: ValueAndMax;
    name: string;
};

type CharacterSheetRenderOptions = CreatureSheetRenderOptions;

type CharacterSheetConfiguration = CreatureSheetConfiguration;

type CharacterSheetRenderContext = CreatureSheetRenderContext & {
    drawbacks?: CharacterSheetQuality[];
    qualities?: CharacterSheetQuality[];
    skills?: CharacterSheetSkill[];
};

type CharacterSheetSkill = {
    id: string;
    modifier: string;
    name: string;
    specialty: boolean;
    uuid: ItemUUID;
};

export type {
    CharacterSheetConfiguration,
    CharacterSheetPart,
    CharacterSheetQuality,
    CharacterSheetRenderContext,
    CharacterSheetRenderOptions,
    CharacterSheetSkill,
};
