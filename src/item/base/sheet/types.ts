import type {
    DocumentSheetConfiguration,
    DocumentSheetRenderContext,
    DocumentSheetRenderOptions,
} from "@7h3laughingman/foundry-types/client/applications/api/document-sheet.mjs";
import type { ActorAFMBE } from "actor";
import type { ItemAFMBE } from "..";
import type { ActiveEffectChangeTemplateField, ActiveEffectType } from "active-effect";

type ItemSheetPart = "description" | "effects" | "header" | "tabs";

type ItemSheetRenderOptions = DocumentSheetRenderOptions;

type ItemSheetEffect = {
    entries: ActiveEffectChangeTemplateField[];
    index: number;
    rootName: string;
    title: string;
};

type ItemSheetRenderContext = DocumentSheetRenderContext & {
    actor?: ActorAFMBE | null;
    description?: { enriched: string; value: string };
    effects?: ItemSheetEffect[];
    effectTypes?: SelectOption<ActiveEffectType>[];
    isOwned?: boolean;
    item?: ItemAFMBE;
};

type ItemSheetLevel = {
    label: string;
    max: number | "any";
    min: number | "any";
    name: string;
    value: number;
};

type ItemSheetConfiguration = DocumentSheetConfiguration;

export type {
    ItemSheetConfiguration,
    ItemSheetEffect,
    ItemSheetLevel,
    ItemSheetPart,
    ItemSheetRenderContext,
    ItemSheetRenderOptions,
};
