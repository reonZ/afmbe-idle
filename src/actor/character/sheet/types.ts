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
};

export type {
    CharacterSheetConfiguration,
    CharacterSheetPart,
    CharacterSheetQuality,
    CharacterSheetRenderContext,
    CharacterSheetRenderOptions,
    CharacterSheetSkill,
};
