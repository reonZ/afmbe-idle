import { ImageFilePath } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { ItemUUID } from "@7h3laughingman/foundry-types/common/documents/_module.mjs";
import type {
    ActorSheetConfiguration,
    ActorSheetPart,
    ActorSheetRenderContext,
    ActorSheetRenderOptions,
    CreatureAttributeType,
    CreatureSecondaryType,
    CreatureSpeed,
} from "actor";
import type { TaskApplicationSelected } from "application";

type CreatureSheetPart = ActorSheetPart | "attributes";

type CreatureSheetRenderOptions = ActorSheetRenderOptions;

type CreatureSheetConfiguration = ActorSheetConfiguration;

type CreatureSheetRenderContext = ActorSheetRenderContext & {
    img?: ImageFilePath;
    primary?: {
        key: CreatureAttributeType;
        label: string;
        value: number;
    }[];

    secondary?: {
        key: CreatureSecondaryType;
        label: string;
        value: number;
        max: number | null;
    }[];
    speed?: CreatureSpeed;
};

type RollTaskTargetData = Partial<TaskApplicationSelected> & {
    disable?: string;
    origin?: ItemUUID;
};

export type {
    CreatureSheetConfiguration,
    CreatureSheetPart,
    CreatureSheetRenderContext,
    CreatureSheetRenderOptions,
    RollTaskTargetData,
};
