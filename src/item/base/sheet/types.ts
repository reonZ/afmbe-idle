import type {
    DocumentSheetConfiguration,
    DocumentSheetRenderContext,
    DocumentSheetRenderOptions,
} from "@7h3laughingman/foundry-types/client/applications/api/document-sheet.mjs";
import type { ActiveEffectTypeField, ActiveEffectTypeId } from "active-effect";
import type { ActorAFMBE } from "actor";
import type { PositiveIntegerField } from "fields";
import type { ItemAFMBE } from "..";

type ItemSheetPart = "description" | "effects" | "header" | "tabs";

type ItemSheetRenderOptions = DocumentSheetRenderOptions;

type ItemSheetEffect = {
    entries: ActiveEffectTypeField[];
    id: string;
    index: number;
    rootName: string;
    title: string;
    type: ActiveEffectTypeId;
};

type ItemSheetRenderContext = DocumentSheetRenderContext & {
    actor?: ActorAFMBE | null;
    description?: { enriched: string; value: string };
    effects?: ItemSheetEffect[];
    effectTypes?: SelectOption<ActiveEffectTypeId>[];
    isOwned?: boolean;
    item?: ItemAFMBE;
    level?: { field: PositiveIntegerField; max?: number; value: number };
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
